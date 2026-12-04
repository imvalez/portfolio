/* Web Audio. The effects are synthesized; the only file is the background loop
   (public/audio/README.md). Off for a new visit: the AudioContext and the download
   happen only after the visitor turns the sounds on. The choice lasts for the visit
   (sessionStorage), the volume level between visits (localStorage). */

/* kick…drop belong to the scene: the companion's actions (kick, lift, key = one typed key,
   step) and the 3D objects the visitor handles (pop = poked, grab, drop). copy = address copied. */
export type SoundName = "hover" | "tap" | "whoosh" | "chime" | "kick" | "lift" | "key" | "step" | "pop" | "grab" | "drop" | "copy";

/** low (default), medium, high */
export const VOLUMES = [0.5, 0.9, 1.5] as const;
const ON_KEY = "sound-on";
const VOLUME_KEY = "sound-volume";
/* the file is the loop wrapped in half a second of itself, so any decoder delay stays seamless */
export const MUSIC = { url: "/audio/ambient.m4a", start: 0.5, length: 1080932 / 44100, gain: 0.14 };

type Graph = { ctx: AudioContext; master: GainNode };

let graph: Graph | null = null;
let on: boolean | null = null;
let volume: number | null = null;
const last: Partial<Record<SoundName, number>> = {};
const listeners = new Set<() => void>();

function read(store: "sessionStorage" | "localStorage", key: string) {
  try {
    return globalThis[store]?.getItem(key) ?? null;
  } catch {
    return null; // storage blocked
  }
}
function write(store: "sessionStorage" | "localStorage", key: string, value: string) {
  try {
    globalThis[store]?.setItem(key, value);
  } catch {
    // storage blocked: the choice lasts until the next reload
  }
}
const notify = () => listeners.forEach((listener) => listener());

export const isSoundOn = () => (on ??= read("sessionStorage", ON_KEY) === "1");

export function getVolume() {
  if (volume === null) {
    const saved = Number(read("localStorage", VOLUME_KEY) ?? 0);
    volume = saved in VOLUMES ? saved : 0;
  }
  return volume;
}

export function subscribeSound(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

/** Output level follows on/off and tab visibility, with a fade; silent contexts are suspended. */
function sync() {
  if (!graph) return;
  const { ctx, master } = graph;
  const audible = isSoundOn() && !globalThis.document?.hidden;
  if (audible) void ctx.resume();
  master.gain.setTargetAtTime(audible ? VOLUMES[getVolume()] : 0, ctx.currentTime, audible ? 0.25 : 0.15);
  if (!audible) {
    setTimeout(() => {
      if (!isSoundOn() || globalThis.document?.hidden) void ctx.suspend();
    }, 700);
  }
}

async function playMusic(ctx: AudioContext, out: AudioNode) {
  try {
    const response = await fetch(MUSIC.url);
    if (!response.ok) return;
    const source = ctx.createBufferSource();
    source.buffer = await ctx.decodeAudioData(await response.arrayBuffer());
    source.loop = true;
    source.loopStart = MUSIC.start;
    source.loopEnd = MUSIC.start + MUSIC.length;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(MUSIC.gain, ctx.currentTime + 3);
    source.connect(gain).connect(out);
    source.start(0, MUSIC.start);
  } catch {
    // no background: the effects still work
  }
}

/** master volume into a limiter, so that sounds piling up never clip */
export function createOutput(ctx: BaseAudioContext) {
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -10;
  limiter.knee.value = 4;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.2;
  const master = ctx.createGain();
  master.connect(limiter).connect(ctx.destination);
  return master;
}

/** Only inside a user gesture: iOS Safari starts audio nowhere else. */
function start() {
  if (!graph) {
    const ctx = new AudioContext();
    const master = createOutput(ctx);
    master.gain.value = 0;
    graph = { ctx, master };
    globalThis.document?.addEventListener("visibilitychange", sync);
    void playMusic(ctx, master);
  }
  sync();
}

/** Call from a click handler. */
export function setSound(next: boolean) {
  on = next;
  write("sessionStorage", ON_KEY, next ? "1" : "0");
  if (next) start();
  else sync();
  notify();
}

export function setVolume(next: number) {
  volume = next;
  write("localStorage", VOLUME_KEY, String(next));
  sync();
  notify();
}

/** A visit that already turned the sounds on gets them back at its first gesture. */
export function restoreSound() {
  const gestures = ["pointerup", "click", "keydown"] as const;
  const stop = () => gestures.forEach((type) => document.removeEventListener(type, resume, true));
  const resume = () => {
    if (isSoundOn()) start();
    if (!isSoundOn() || graph?.ctx.state === "running") stop();
  };
  if (isSoundOn() && !graph) gestures.forEach((type) => document.addEventListener(type, resume, true));
  return stop;
}

function envelope(ctx: BaseAudioContext, out: AudioNode, start: number, peak: number, attack: number, length: number) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  gain.connect(out);
  return gain;
}

/** a sine (or other wave) that may glide to a second pitch */
function tone(ctx: BaseAudioContext, out: AudioNode, from: number, peak: number, length: number, { to = from, delay = 0, attack = 0.008, type = "sine" as OscillatorType } = {}) {
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
  oscillator.connect(envelope(ctx, out, start, peak, attack, length));
  oscillator.start(start);
  oscillator.stop(start + length);
}

/** filtered noise; the band may move through up to three frequencies */
function noise(ctx: BaseAudioContext, out: AudioNode, band: number[], peak: number, length: number, { delay = 0, attack = 0.004, type = "bandpass" as BiquadFilterType } = {}) {
  const start = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(band[0], start);
  band.slice(1).forEach((hz, i) => filter.frequency.exponentialRampToValueAtTime(hz, start + (length * (i + 1)) / (band.length - 1)));
  source.connect(filter).connect(envelope(ctx, out, start, peak, attack, length));
  source.start(start);
}

type Recipe = (ctx: BaseAudioContext, out: AudioNode, pitch: number) => void;

export const SOUNDS: Record<SoundName, Recipe> = {
  hover: (c, o, p) => tone(c, o, 1320 * p, 0.17, 0.07),
  tap: (c, o) => tone(c, o, 540, 0.27, 0.12, { to: 420 }),
  whoosh: (c, o) => noise(c, o, [250, 1100, 350], 0.22, 0.7, { attack: 0.28 }),
  chime: (c, o) => [523.25, 659.25, 783.99].forEach((hz, i) => tone(c, o, hz, 0.04, 1.3, { delay: i * 0.09 })),
  kick: (c, o) => {
    tone(c, o, 190, 0.34, 0.2, { to: 70, attack: 0.003 });
    noise(c, o, [900], 0.15, 0.05);
  },
  lift: (c, o) => {
    // two metal plates touching
    tone(c, o, 880, 0.115, 0.3, { type: "triangle", attack: 0.002 });
    tone(c, o, 1318, 0.092, 0.22, { delay: 0.05, type: "triangle", attack: 0.002 });
    tone(c, o, 130, 0.16, 0.2, { to: 190 });
  },
  key: (c, o, p) => {
    noise(c, o, [2600 * p], 0.67, 0.04, { attack: 0.001 });
    tone(c, o, 220 * p, 0.23, 0.04, { attack: 0.002 });
  },
  step: (c, o, p) => noise(c, o, [320 * p], 0.8, 0.09, { type: "lowpass" }),
  pop: (c, o) => tone(c, o, 320, 0.33, 0.13, { to: 760 }),
  grab: (c, o) => tone(c, o, 300, 0.41, 0.11, { to: 460, type: "triangle" }),
  drop: (c, o) => {
    tone(c, o, 330, 0.29, 0.16, { to: 150 });
    noise(c, o, [500], 0.13, 0.07, { delay: 0.02 });
  },
  copy: (c, o) => [880, 1174.66].forEach((hz, i) => tone(c, o, hz, 0.08, 0.25, { delay: i * 0.08 })),
};

/* seconds between two plays of the same sound: repeated ones must not pile up */
const GAP: Partial<Record<SoundName, number>> = { hover: 0.09, key: 0.06, step: 0.18, whoosh: 0.35, chime: 1 };
const VARIED: SoundName[] = ["hover", "key", "step"];

export function playSound(name: SoundName): void {
  if (!isSoundOn() || !graph || globalThis.document?.hidden) return;
  const { ctx, master } = graph;
  if (ctx.state !== "running") void ctx.resume();
  if (ctx.currentTime - (last[name] ?? -9) < (GAP[name] ?? 0.05)) return;
  last[name] = ctx.currentTime;
  SOUNDS[name](ctx, master, VARIED.includes(name) ? 0.92 + Math.random() * 0.16 : 1);
}
