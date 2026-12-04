/* The small games of the ride, kept free of three.js so the tests and the HTML counter can
   load them: what the visitor caught and scored, what he asked the companion for, the thrown ball. */

export const FIREFLIES = 12;
const KEY = "fly-fireflies";

type Rect = { left: number; top: number; right: number; bottom: number };

export const play = {
  /** bit i set: firefly i is caught */
  caught: 0,
  goals: 0,
  reps: 0,
  /** clock-ins at the PDM computer: odd = in, even = out */
  stamps: 0,
  /** when the last one happened (Date.now()) */
  stampedAt: 0,
  /** a clip the visitor asked the companion for, played over his routine while `left` > 0 */
  clip: { name: "", second: 0, left: 0 },
  /** a jump (or several in a row), and a turn on himself: seconds left */
  hop: { left: 0, total: 1, hops: 1 },
  spin: 0,
  /** curls asked by touching the dumbbell */
  curls: 0,
  pokes: 0,
  /** he holds the dumbbell: no clip can go over that */
  busy: false,
  /* The ball of the MatchPro stop, in the companion's units, from where it rests: `along` the
     kick, `up` from the floor, `side` towards the visitor. "cycle": the companion's own kick
     moves it; "held": in the visitor's hand; "free": thrown; "back": rolling home. */
  ball: { mode: "cycle" as "cycle" | "held" | "free" | "back", along: 0, up: 0, side: 0, vx: 0, vy: 0, scored: false },
  /** where each touchable piece shows on screen (viewport pixels) and how visible it is; written by the scene */
  targets: {} as Record<string, { rect: Rect | null; opacity: number }>,
};

const listeners = new Set<() => void>();
/** For the counter: called when a number changes. */
export function subscribePlay(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
const tell = () => listeners.forEach((listener) => listener());

export function score(what: "goals" | "reps" | "stamps") {
  play[what]++;
  if (what === "stamps") play.stampedAt = Date.now();
  tell();
}

export function caughtCount(mask = play.caught) {
  let count = 0;
  for (let rest = mask; rest; rest >>= 1) count += rest & 1;
  return count;
}

/** What the visit remembers; anything else than a valid mask counts as nothing caught. */
export function readCaught(text: string | null) {
  const mask = Number(text);
  return Number.isInteger(mask) && mask > 0 && mask < 1 << FIREFLIES ? mask : 0;
}

/** True the first time a firefly is caught. */
export function catchFirefly(index: number) {
  if (index < 0 || index >= FIREFLIES || play.caught & (1 << index)) return false;
  play.caught |= 1 << index;
  try {
    sessionStorage.setItem(KEY, String(play.caught));
  } catch {
    // private mode or no storage: the count lives as long as the page
  }
  tell();
  return true;
}

export function restorePlay() {
  try {
    play.caught = readCaught(sessionStorage.getItem(KEY));
  } catch {
    play.caught = 0;
  }
  tell();
}

/* ---- what the companion does when touched ---- */

const HOP = { seconds: 0.45, height: 0.32 };
const SPIN_SECONDS = 0.7;

function hop(hops = 1) {
  play.hop.total = play.hop.left = HOP.seconds * hops;
  play.hop.hops = hops;
}
function act(name: string, seconds: number) {
  play.clip.name = name;
  play.clip.second = 0;
  play.clip.left = seconds;
}
/** A goal, the last firefly: two jumps with an arm up. */
export function cheer() {
  hop(2);
  act("wave", 1.6);
}
/** A touch: he jumps, then waves, then turns on himself, in turn (no wave with the dumbbell in his hand). */
export function poke() {
  const turn = play.pokes++ % (play.busy ? 2 : 3);
  if (turn === 0) hop();
  else if (turn === 1 && !play.busy) act("wave", 1.67);
  else play.spin = SPIN_SECONDS;
}
/** Height of his feet above the floor, in his own units (he is 2 tall). */
export const hopHeight = () =>
  play.hop.left > 0 ? HOP.height * Math.abs(Math.sin(Math.PI * play.hop.hops * (1 - play.hop.left / play.hop.total))) : 0;
/** His turn on himself, in radians: a whole one, eased at both ends. */
export function spinAngle() {
  if (play.spin <= 0) return 0;
  const done = 1 - play.spin / SPIN_SECONDS;
  return 2 * Math.PI * done * done * (3 - 2 * done);
}

/* ---- the thrown ball ---- */

/* The pitch, seen from the side: the companion kicks towards `far`; the goal stands behind
   him, its line at `line`, its net at `back`; a ball that crosses the line below `bar` is in. */
export const FIELD = { far: 5, line: -2.3, back: -2.95, bar: 0.75, gravity: 9, bounce: 0.55, grip: 2.4, top: 10 };

type Ball = typeof play.ball;

/** One step of the thrown ball. Returns what happened: a bounce, a goal, or "rest" once it lies still. */
export function ballStep(ball: Ball, dt: number): "" | "bounce" | "goal" | "rest" {
  let event: "" | "bounce" | "goal" = "";
  const before = ball.along;
  ball.vy -= FIELD.gravity * dt;
  ball.along += ball.vx * dt;
  ball.up += ball.vy * dt;
  if (ball.up <= 0) {
    ball.up = 0;
    if (ball.vy < -1) {
      ball.vy *= -FIELD.bounce;
      ball.vx *= 0.85;
      event = "bounce";
    } else {
      ball.vy = 0;
      // rolling: the grass slows it down
      ball.vx -= Math.sign(ball.vx) * Math.min(Math.abs(ball.vx), FIELD.grip * dt);
    }
  }
  if (ball.along > FIELD.far) {
    ball.along = FIELD.far;
    ball.vx = -Math.abs(ball.vx) * FIELD.bounce;
  }
  if (!ball.scored && before > FIELD.line && ball.along <= FIELD.line) {
    if (ball.up < FIELD.bar) {
      ball.scored = true;
      event = "goal";
    } else {
      // over the bar: it comes back
      ball.along = FIELD.line;
      ball.vx = Math.abs(ball.vx) * FIELD.bounce;
      event = "bounce";
    }
  }
  if (ball.scored) {
    // in the net: it loses its speed and stays inside
    ball.vx *= Math.exp(-6 * dt);
    if (ball.along < FIELD.back) {
      ball.along = FIELD.back;
      ball.vx = 0;
    }
    if (ball.along > FIELD.line - 0.1) {
      ball.along = FIELD.line - 0.1;
      ball.vx = 0;
    }
    if (ball.up > FIELD.bar) {
      ball.up = FIELD.bar;
      ball.vy = -Math.abs(ball.vy) * 0.3;
    }
  }
  return event || (ball.up === 0 && ball.vy === 0 && Math.abs(ball.vx) < 0.05 ? "rest" : "");
}
