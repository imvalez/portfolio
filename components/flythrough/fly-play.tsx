"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { setFlyHover } from "@/lib/experience";
import { playSound } from "@/lib/sound";
import { BALL_REST, Faded } from "./fly-actor";
import { FIELD, FIREFLIES, ballStep, catchFirefly, caughtCount, cheer, play, poke, restorePlay, score } from "./fly-play-state";
import { FOV, HALF, ORANGE, STOPS, overlaps, ride, type Box } from "./fly-ride";

/* The games of the ride: fireflies to catch with the light of the cursor, the ball to throw
   into a small goal, and a scene that answers every touch. The canvas gets no events, so the
   pointer is followed on the document and only counts where it is over no text or control. */

declare global {
  // read by the browser checks: where each firefly shows (x, y, radius in pixels; radius 0 = not catchable now), and the ball
  interface Window {
    __flyPlay?: { fireflies: Float32Array; ball: typeof play.ball };
  }
}

/* Where each firefly waits: the position along the ride at which it is framed, where on screen
   then (-1..1) and how far from the camera. Wide: right of the text. Narrow: in the window
   above each card. The last one waits by the end ring. */
const WIDE = [
  [0, 0.25, 0.62, 5], [0.45, 0.75, -0.55, 5], [1, 0.9, 0.3, 4], [1, -0.05, -0.6, 5.6],
  [1.5, 0.5, 0.2, 5], [2, -0.05, 0.35, 5.6], [2.5, 0.3, 0.45, 5], [3, -0.06, -0.1, 5.6],
  [3.5, 0.6, -0.3, 5], [4, 0.75, 0.5, 6], [4.5, 0.2, -0.5, 6], [5, 0.45, 0.5, 5],
];
const NARROW = [
  [0.75, -0.55, 0.3, 6], [0.45, 0.5, -0.2, 6], [1, -0.6, 0.55, 8], [1, 0.6, 0, 7],
  [2, 0.6, 0.6, 8], [2, -0.55, 0.05, 7], [3, -0.6, 0.6, 8], [3, 0.5, 0.1, 7],
  [4, 0.5, 0.5, 8], [4, -0.5, 0.2, 7], [5, -0.6, 0.6, 6], [5, 0.65, 0.75, 6],
];
/* world size of a firefly's glow, and its size on screen in CSS pixels */
const GLOW = { size: 0.24, min: 18, max: 64 };
/* a finger needs 44 px; the light of the cursor catches a little wider than it looks */
const REACH = 24;
const BLOCKED = "[data-fly-text], a, button, input, select, textarea, label, summary, .site-header, .site-footer, .fly-loader";
const TAP = { ms: 600, px: 10 };
/* The goal, in the companion's units: it stands in front of the small screens, `side` towards
   the visitor from the ball's rest (a ball in the hand comes to that line), its posts `half`
   apart from the middle, the crossbar at `height`. `turn` opens its mouth to the visitor a little. */
const GOAL = { side: 0.55, half: 0.42, height: 1.1, turn: 0.45, post: 0.035, thread: 0.012 };
const GOAL_AT = new THREE.Vector3(BALL_REST.x + GOAL.side, 0, BALL_REST.z + FIELD.line);
const GOAL_BOX = new THREE.Box3(new THREE.Vector3(-0.45, 0, -0.7), new THREE.Vector3(0.45, GOAL.height + 0.05, 0.05));
const STAMP_BOX = new THREE.Box3(new THREE.Vector3(-0.3, -0.3, -0.05), new THREE.Vector3(0.3, 0.3, 0.05));
const STAMP_SECONDS = 1.8;
const WAVE_SECONDS = 0.6;

const vertex = /* glsl */ `
uniform float uTime;
uniform float uScale;
uniform float uDpr;
attribute float aAlpha;
attribute float aBurst;
varying float vAlpha;
void main() {
  vec4 mv = viewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = -mv.z;
  float breath = 0.85 + 0.15 * sin(uTime * 2.6 + position.x * 5.0);
  vAlpha = aAlpha * (1.0 - aBurst) * smoothstep(0.3, 1.5, depth);
  gl_PointSize = clamp(${GLOW.size.toFixed(2)} * uScale / max(depth, 0.1), ${GLOW.min.toFixed(1)} * uDpr, ${GLOW.max.toFixed(1)} * uDpr) * breath * (1.0 + 2.5 * aBurst);
}`;
const fragment = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord * 2.0 - 1.0);
  float core = smoothstep(0.4, 0.1, d);
  float halo = smoothstep(1.0, 0.0, d);
  gl_FragColor = vec4(uColor * (1.0 + 0.6 * core), (core + 0.5 * halo * halo) * vAlpha);
  #include <colorspace_fragment>
}`;

const UP = new THREE.Vector3(0, 1, 0);
const point = new THREE.Vector3();
const normal = new THREE.Vector3();
const ndc = new THREE.Vector2();
const plane = new THREE.Plane();
const raycaster = new THREE.Raycaster();
const FLASH = new THREE.Color(ORANGE);

/** Is this point of the screen on a touchable piece? Its box, grown to a finger's size. */
function touches(name: string, x: number, y: number, width: number) {
  const target = play.targets[name];
  if (!target?.rect || target.opacity < 0.5) return false;
  const { left, top, right, bottom } = target.rect;
  // (a box as wide as the view is a piece at or behind the camera)
  if (right - left > width * 0.8) return false;
  const padX = Math.max(0, 44 - (right - left)) / 2;
  const padY = Math.max(0, 44 - (bottom - top)) / 2;
  return x >= left - padX && x <= right + padX && y >= top - padY && y <= bottom + padY;
}

/** A firefly is caught: a flash, a pop, and the counter is told where it was. */
function caught(index: number, screen: Float32Array) {
  if (!catchFirefly(index)) return;
  playSound("pop");
  document.dispatchEvent(new CustomEvent("play:catch", { detail: { x: screen[index * 3], y: screen[index * 3 + 1] } }));
  if (caughtCount() === FIREFLIES) cheer();
}

type Rig = { path: THREE.Curve<THREE.Vector3>; target: THREE.Curve<THREE.Vector3> };

/** Places the fireflies in the world from the table of the current shape of the viewport. */
function scatter(rig: Rig, aspect: number) {
  const camera = new THREE.PerspectiveCamera(FOV, aspect, 0.1, 140);
  const forward = new THREE.Vector3();
  const out = new Float32Array(FIREFLIES * 3);
  (aspect >= 1 ? WIDE : NARROW).forEach(([at, x, y, depth], index) => {
    camera.position.copy(rig.path.getPoint(at / STOPS));
    camera.lookAt(rig.target.getPoint(at / STOPS));
    camera.updateMatrixWorld();
    point.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize();
    camera.position.addScaledVector(point, depth / point.dot(camera.getWorldDirection(forward))).toArray(out, index * 3);
  });
  return out;
}

/** The goal, around the middle of its line: posts, crossbar, sides, and in high quality a few
    threads of net. Thin bars merged into one geometry: one draw call. */
function goalBars(net: boolean) {
  const [left, right, back] = [-GOAL.half, GOAL.half, FIELD.back - FIELD.line];
  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const bars: THREE.BufferGeometry[] = [];
  const bar = (a: number[], b: number[], thick = GOAL.post) => {
    from.fromArray(a);
    to.fromArray(b);
    // a box along z, turned from one end to the other and moved half way
    matrix.lookAt(from, to, UP).setPosition(from.add(to).multiplyScalar(0.5));
    bars.push(new THREE.BoxGeometry(thick, thick, to.distanceTo(from) * 2 + thick).applyMatrix4(matrix));
  };
  for (const x of [left, right]) {
    bar([x, 0, 0], [x, GOAL.height, 0]);
    bar([x, GOAL.height, 0], [x, 0, back]);
    bar([x, 0, 0], [x, 0, back]);
  }
  bar([left, GOAL.height, 0], [right, GOAL.height, 0]);
  bar([left, 0, back], [right, 0, back]);
  if (net) {
    for (const t of [0.2, 0.4, 0.6, 0.8]) {
      bar([left, GOAL.height * (1 - t), back * t], [right, GOAL.height * (1 - t), back * t], GOAL.thread);
      const x = left + (right - left) * t;
      bar([x, GOAL.height, 0], [x, 0, back], GOAL.thread);
    }
  }
  const merged = mergeGeometries(bars);
  bars.forEach((piece) => piece.dispose());
  return merged;
}

export function Play({ rig, walls, accents, extras }: { rig: Rig; walls: number[]; accents: string[]; extras: boolean }) {
  const get = useThree((state) => state.get);
  const aspect = useThree((state) => state.size.width / state.size.height);
  const base = useMemo(() => scatter(rig, aspect), [rig, aspect]);
  const [geometry, material] = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(FIREFLIES * 3), 3));
    g.setAttribute("aAlpha", new THREE.BufferAttribute(new Float32Array(FIREFLIES), 1));
    g.setAttribute("aBurst", new THREE.BufferAttribute(new Float32Array(FIREFLIES), 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { uTime: { value: 0 }, uScale: { value: 1 }, uDpr: { value: 1 }, uColor: { value: new THREE.Color(ORANGE) } },
      transparent: true,
      depthWrite: false,
      // seen through whatever stands in front; the screens of the corridor hide them by rule (walls)
      depthTest: false,
    });
    return [g, m];
  }, []);
  const goal = useMemo(() => goalBars(extras), [extras]);
  // passed as props, so R3F does not free them
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );
  useEffect(() => () => goal.dispose(), [goal]);
  const goalColor = useMemo(() => new THREE.Color(accents[1] ?? ORANGE), [accents]);

  const lights = useRef<THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>>(null);
  const pitch = useRef<THREE.Group>(null);
  const net = useRef<THREE.MeshBasicMaterial>(null);
  const stamp = useRef<THREE.Group>(null);
  const wave = useRef<THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>>(null);
  const game = useRef({
    time: 0,
    /* the pointer, mouse or finger, in viewport pixels; `free`: over no text or control */
    pointer: { x: 0, y: 0, has: false, mouse: false, free: false },
    press: { x: 0, y: 0, at: 0, free: false },
    hover: null as "grab" | "grabbing" | "poke" | null,
    /* x, y and catch radius of each firefly on screen */
    screen: new Float32Array(FIREFLIES * 3),
    /* speed of the hand that holds the ball */
    hand: { vx: 0, vy: 0 },
    still: 0,
    flash: 0,
    stamp: STAMP_SECONDS,
    wave: WAVE_SECONDS,
    hud: null as HTMLElement | null,
    footer: null as HTMLElement | null,
    footerTop: Infinity,
    hudBox: null as Box | null,
    hudAge: 0,
    covered: false,
  });

  useEffect(() => {
    const g = game.current;
    const p = g.pointer;
    restorePlay();
    window.__flyPlay = { fireflies: g.screen, ball: play.ball };

    const free = (target: EventTarget | null) => ride.ready && target instanceof Element && !target.closest(BLOCKED);
    const hit = (name: string, x: number, y: number) => touches(name, x, y, get().size.width);
    const follow = (event: PointerEvent) => {
      p.x = event.clientX;
      p.y = event.clientY;
      p.has = true;
      p.mouse = event.pointerType === "mouse";
      p.free = free(event.target);
    };
    // also fires when scrolling moves another element under a still pointer
    const over = (event: PointerEvent) => {
      if (event.pointerType === "mouse") p.free = free(event.target);
    };
    const leave = () => {
      p.has = false;
    };
    const release = (thrown: boolean) => {
      const ball = play.ball;
      ball.mode = "free";
      ball.vx = thrown ? THREE.MathUtils.clamp(g.hand.vx, -FIELD.top, FIELD.top) : 0;
      ball.vy = thrown ? THREE.MathUtils.clamp(g.hand.vy, -FIELD.top, FIELD.top) : 0;
      g.still = 0;
      playSound("drop");
    };
    const tap = (x: number, y: number) => {
      for (let i = 0; i < FIREFLIES; i++) {
        if (g.screen[i * 3 + 2] > 0 && Math.hypot(g.screen[i * 3] - x, g.screen[i * 3 + 1] - y) < g.screen[i * 3 + 2]) return caught(i, g.screen);
      }
      if (Math.abs(ride.stop - 3) < 0.04 && hit("dumbbell", x, y)) {
        play.curls = Math.min(play.curls + 1, 3);
        return playSound("tap");
      }
      // his head and shoulders stay his, even where the desk's box covers them
      const him = play.targets.actor?.rect;
      const head = him !== null && him !== undefined && y < him.top + (him.bottom - him.top) * 0.3 && hit("actor", x, y);
      if (!head && hit("desk", x, y)) {
        // a clock-in at the attendance system
        g.stamp = 0;
        score("stamps");
        return playSound("copy");
      }
      if (hit("actor", x, y)) {
        poke();
        return playSound("tap");
      }
      // nothing there: the scene still answers, a ring of light and the dust that opens
      const { camera, size } = get();
      ride.ripple.point.set((x / size.width) * 2 - 1, 1 - (y / size.height) * 2);
      ride.ripple.age = 0;
      raycaster.setFromCamera(ride.ripple.point, camera);
      if (wave.current) {
        raycaster.ray.at(6, wave.current.position);
        wave.current.quaternion.copy(camera.quaternion);
      }
      g.wave = 0;
      playSound("hover");
    };
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button > 0) return;
      follow(event);
      g.press.x = p.x;
      g.press.y = p.y;
      g.press.at = performance.now();
      g.press.free = p.free;
      if (p.free && hit("ball", p.x, p.y)) {
        play.ball.mode = "held";
        play.ball.scored = false;
        g.hand.vx = g.hand.vy = 0;
        // at once: no text may be selected while the ball is dragged (styles/play.css)
        setFlyHover((g.hover = "grabbing"));
        playSound("grab");
      }
    };
    const up = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      if (play.ball.mode === "held") release(true);
      else if (g.press.free && performance.now() - g.press.at < TAP.ms && Math.hypot(event.clientX - g.press.x, event.clientY - g.press.y) < TAP.px) {
        tap(event.clientX, event.clientY);
      }
      g.press.free = false;
      // a lifted finger is not a pointer that rests there
      if (event.pointerType !== "mouse") p.has = false;
    };
    const cancel = () => {
      g.press.free = false;
      if (play.ball.mode === "held") release(false);
      if (!p.mouse) p.has = false;
    };
    // a finger that takes the ball must not scroll the page: the only moment the page stays still
    const hold = (event: TouchEvent) => {
      const finger = event.touches[0];
      if (event.touches.length === 1 && free(event.target) && hit("ball", finger.clientX, finger.clientY)) event.preventDefault();
    };
    const options = { passive: true };
    document.addEventListener("pointermove", follow, options);
    document.addEventListener("pointerover", over, options);
    document.addEventListener("pointerdown", down, options);
    document.addEventListener("pointerup", up, options);
    document.addEventListener("pointercancel", cancel, options);
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("touchstart", hold, { passive: false });
    return () => {
      document.removeEventListener("pointermove", follow);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", cancel);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("touchstart", hold);
      play.ball.mode = "cycle";
      setFlyHover(null);
      delete window.__flyPlay;
    };
  }, [get]);

  useFrame(({ camera, size, viewport }, delta) => {
    const g = game.current;
    const p = g.pointer;
    // never 0: the speed of the hand divides by it
    const dt = Math.max(Math.min(delta, 0.1), 1e-4);
    g.time += dt;
    ride.ripple.age += dt;
    const all = caughtCount() === FIREFLIES;
    // the reward waits for the visitor at the end ring
    if (all && ride.party === Infinity && ride.stop > STOPS - 0.25 && ride.ready) {
      ride.party = 0;
      cheer();
      playSound("chime");
    }
    ride.party += dt;

    /* ---- fireflies ---- */
    if (!lights.current) return;
    const { attributes } = lights.current.geometry;
    const { uniforms } = lights.current.material;
    const positions = attributes.position.array as Float32Array;
    const alpha = attributes.aAlpha.array as Float32Array;
    const burst = attributes.aBurst.array as Float32Array;
    const pixels = size.height / (2 * HALF);
    const ease = 1 - Math.exp(-dt * 8);
    for (let i = 0; i < FIREFLIES; i++) {
      const k = i * 3;
      const got = (play.caught >> i) & 1;
      g.screen[k + 2] = 0;
      if (all) {
        // every one caught: they come out of the end ring and stay around it
        const out = extras ? Math.min(ride.party / 1.2, 1) : 0;
        const angle = (i / FIREFLIES) * Math.PI * 2 + g.time * 0.4;
        const radius = ride.ring.radius * 1.22 * out * (2 - out);
        positions[k] = ride.ring.pos.x + Math.cos(angle) * radius;
        positions[k + 1] = ride.ring.pos.y + Math.sin(angle) * radius;
        positions[k + 2] = ride.ring.pos.z + 0.2;
        burst[i] += (0 - burst[i]) * ease;
        alpha[i] += ((ride.stop > STOPS - 1 ? out : 0) - alpha[i]) * ease;
        continue;
      }
      // each wanders a little around its place
      const x = (positions[k] = base[k] + 0.45 * Math.sin(g.time * 0.5 + i * 2.1));
      const y = (positions[k + 1] = base[k + 1] + 0.3 * Math.sin(g.time * 0.7 + i * 1.3));
      const z = (positions[k + 2] = base[k + 2] + 0.3 * Math.cos(g.time * 0.4 + i * 3.7));
      if (got) {
        // caught: it swells and goes out
        burst[i] = Math.min(burst[i] + dt * 3.5, 1);
        continue;
      }
      burst[i] = 0;
      point.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
      const depth = -point.z;
      point.applyMatrix4(camera.projectionMatrix);
      const px = ((point.x + 1) / 2) * size.width;
      const py = ((1 - point.y) / 2) * size.height;
      let seen = depth > 0.6 && Math.abs(point.x) < 1 && Math.abs(point.y) < 1;
      // a screen of the corridor stands between it and the camera: it shows as the screen fades, the camera going through
      for (let w = 0; w < walls.length; w++) if (camera.position.z - 1.4 > walls[w] && walls[w] > z) seen = false;
      // the text rule: behind a text block it nearly goes out and cannot be caught
      let shown = seen ? 1 : 0;
      for (let t = 0; seen && t < ride.texts.length; t++) {
        const text = ride.texts[t];
        if (px > text.left && px < text.right && py > text.top && py < text.bottom) {
          seen = false;
          shown = 0.1;
        }
      }
      alpha[i] += (shown - alpha[i]) * ease;
      g.screen[k] = px;
      g.screen[k + 1] = py;
      if (!seen) continue;
      const radius = Math.max(REACH, THREE.MathUtils.clamp((GLOW.size * pixels) / depth, GLOW.min, GLOW.max) / 2);
      g.screen[k + 2] = radius;
      // the light of the cursor catches it by passing over
      if (p.has && p.mouse && p.free && Math.hypot(px - p.x, py - p.y) < radius) caught(i, g.screen);
    }
    attributes.position.needsUpdate = true;
    attributes.aAlpha.needsUpdate = true;
    attributes.aBurst.needsUpdate = true;
    uniforms.uTime.value = g.time;
    uniforms.uScale.value = pixels * viewport.dpr;
    uniforms.uDpr.value = viewport.dpr;

    /* ---- the ball: in the hand, thrown, rolling home ---- */
    const ball = play.ball;
    const spot = ride.spots[2];
    if (spot && pitch.current) {
      pitch.current.position.copy(spot.pos);
      pitch.current.rotation.y = spot.yaw;
      pitch.current.scale.setScalar(spot.scale);
    }
    if (ball.mode !== "cycle" && spot) {
      if (Math.abs(ride.stop - 2) > 0.75) {
        // the visitor left: the ball is back at his foot
        ball.mode = "cycle";
        ball.scored = false;
      } else if (ball.mode === "held") {
        // the hand moves on the plane through the ball that faces the visitor
        raycaster.setFromCamera(ndc.set((p.x / size.width) * 2 - 1, 1 - (p.y / size.height) * 2), camera);
        normal.set(Math.cos(spot.yaw), 0, -Math.sin(spot.yaw));
        point.set(BALL_REST.x + ball.side, BALL_REST.y + ball.up, BALL_REST.z + ball.along);
        plane.setFromNormalAndCoplanarPoint(normal, point.multiplyScalar(spot.scale).applyAxisAngle(UP, spot.yaw).add(spot.pos));
        if (raycaster.ray.intersectPlane(plane, point)) {
          point.sub(spot.pos).applyAxisAngle(UP, -spot.yaw).divideScalar(spot.scale);
          // (the ball cannot be carried into the goal: it has to be thrown)
          const along = THREE.MathUtils.clamp(point.z - BALL_REST.z, FIELD.line + 0.5, FIELD.far);
          const height = THREE.MathUtils.clamp(point.y - BALL_REST.y, 0, 3.2);
          const share = 1 - Math.exp(-dt * 18);
          g.hand.vx += ((along - ball.along) / dt - g.hand.vx) * share;
          g.hand.vy += ((height - ball.up) / dt - g.hand.vy) * share;
          ball.along = along;
          ball.up = height;
          // it comes forward to the line of the goal, in front of the companion
          ball.side += (GOAL.side - ball.side) * (1 - Math.exp(-dt * 6));
        }
      } else if (ball.mode === "free") {
        const event = ballStep(ball, dt);
        if (event === "bounce") playSound("drop");
        if (event === "goal") {
          score("goals");
          cheer();
          playSound("chime");
          g.flash = 1;
        }
        g.still = event === "rest" ? g.still + dt : 0;
        if (g.still > (ball.scored ? 1.1 : 0.5)) ball.mode = "back";
      } else {
        const share = 1 - Math.exp(-dt * 4);
        ball.along -= ball.along * share;
        ball.side -= ball.side * share;
        ball.up -= ball.up * share;
        if (Math.abs(ball.along) < 0.02) {
          ball.along = ball.up = ball.side = 0;
          ball.scored = false;
          ball.mode = "cycle";
        }
      }
    }
    g.flash = Math.max(0, g.flash - dt * 1.2);
    net.current?.color.copy(goalColor).lerp(FLASH, g.flash);

    /* ---- what the cursor shows ---- */
    let hover: typeof g.hover = null;
    if (ball.mode === "held") hover = "grabbing";
    else if (p.has && p.mouse && p.free) {
      if (touches("ball", p.x, p.y, size.width)) hover = "grab";
      else if ((Math.abs(ride.stop - 3) < 0.04 && touches("dumbbell", p.x, p.y, size.width)) || touches("desk", p.x, p.y, size.width) || touches("actor", p.x, p.y, size.width)) hover = "poke";
    }
    if (hover !== g.hover) setFlyHover((g.hover = hover));

    /* ---- the clock-in mark above the computer, turned to the visitor ---- */
    g.stamp += dt;
    const desk = ride.spots[1];
    if (stamp.current && desk) {
      const life = g.stamp / STAMP_SECONDS;
      // it pops in, a little too big, and shrinks away at the end
      const pop = Math.min(g.stamp / 0.25, 1);
      stamp.current.visible = life < 1;
      stamp.current.scale.setScalar(desk.scale * (life > 0.85 ? Math.max(1 - life, 0) / 0.15 : pop * (1 + 0.5 * (1 - pop))));
      // (placed also while hidden: the text rule knows where it will show)
      stamp.current.position.set(0, 1.95, 0.5).multiplyScalar(desk.scale).applyAxisAngle(UP, desk.yaw).add(desk.pos);
      stamp.current.quaternion.copy(camera.quaternion);
    }

    /* ---- the ring of light of a click in the open ---- */
    g.wave += dt;
    if (wave.current) {
      const life = g.wave / WAVE_SECONDS;
      wave.current.visible = life < 1;
      if (life < 1) {
        wave.current.scale.setScalar(0.06 + 0.36 * (1 - (1 - life) ** 3));
        wave.current.material.opacity = 0.8 * (1 - life) ** 2;
      }
    }

    /* ---- the counter follows the text rule too: over a text block it steps aside ---- */
    if ((g.hudAge -= dt) < 0) {
      g.hudAge = 0.5;
      g.hud ??= document.querySelector<HTMLElement>(".play-hud");
      g.hudBox = g.hud?.getBoundingClientRect() ?? null;
      g.footer ??= document.querySelector<HTMLElement>(".site-footer");
      g.footerTop = g.footer?.getBoundingClientRect().top ?? Infinity;
    }
    if (g.hud && g.hudBox) {
      let covered = g.footerTop < g.hudBox.bottom;
      for (let t = 0; t < ride.texts.length; t++) if (overlaps(g.hudBox, ride.texts[t])) covered = true;
      if (covered !== g.covered) g.hud.toggleAttribute("data-covered", (g.covered = covered));
    }
  });

  return (
    <>
      <points ref={lights} geometry={geometry} material={material} frustumCulled={false} renderOrder={11} />
      {/* 02: the small goal behind the companion */}
      <group ref={pitch}>
        <Faded box={GOAL_BOX} report="goal" position={GOAL_AT} rotation-y={GOAL.turn}>
          <mesh geometry={goal}>
            <meshBasicMaterial ref={net} transparent opacity={0.9} toneMapped={false} />
          </mesh>
        </Faded>
      </group>
      <group ref={stamp} visible={false}>
        <Faded box={STAMP_BOX} report="stamp">
          <mesh>
            <ringGeometry args={[0.24, 0.28, 40]} />
            <meshBasicMaterial color={ORANGE} transparent toneMapped={false} />
          </mesh>
          {/* the check: a short stroke and a long one */}
          <mesh position={[-0.075, -0.04, 0]} rotation-z={-Math.PI / 4}>
            <planeGeometry args={[0.04, 0.13]} />
            <meshBasicMaterial color={ORANGE} transparent toneMapped={false} />
          </mesh>
          <mesh position={[0.035, 0, 0]} rotation-z={Math.PI / 4}>
            <planeGeometry args={[0.04, 0.24]} />
            <meshBasicMaterial color={ORANGE} transparent toneMapped={false} />
          </mesh>
        </Faded>
      </group>
      <mesh ref={wave} visible={false} renderOrder={12}>
        <ringGeometry args={[0.9, 1, 48]} />
        <meshBasicMaterial color={ORANGE} transparent depthTest={false} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </>
  );
}
