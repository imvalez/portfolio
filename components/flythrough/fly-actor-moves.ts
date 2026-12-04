/* Pure maths of the companion's small actions, kept free of three.js so tests can load it. */

const clamp = (value: number, limit: number) => Math.min(Math.max(value, -limit), limit);

/* How far he turns his head (with the neck), in radians: 70° to each side, 35° up and down.
   A target within BEHIND of straight behind him is out of sight: there the head comes back
   to the middle, so a pointer that crosses his back never makes it snap from side to side. */
export const GAZE = { yaw: 1.22, pitch: 0.61, behind: 0.7 };

/** Head turn towards a direction in his own frame (x = his left, z = ahead): positive to his left. */
export function gazeYaw(x: number, z: number) {
  const angle = Math.atan2(x, z);
  const seen = Math.min((Math.PI - Math.abs(angle)) / GAZE.behind, 1);
  return clamp(angle, GAZE.yaw) * seen * seen * (3 - 2 * seen);
}

/** Head tilt towards the same direction (y = up): positive upwards. */
export function gazePitch(x: number, y: number, z: number) {
  return clamp(Math.atan2(y, Math.hypot(x, z)), GAZE.pitch);
}

/* The kicked ball, in the units of the companion (he is 2 tall): three hops, each lower
   and slower, a roll that dies out, then it rolls back in time for the next kick. */
const GRAVITY = 9;
/* speed upwards and forwards at the start of each hop */
const HOPS = [
  [4, 2.4],
  [2, 2],
  [1, 1.7],
];
/* the roll starts at this speed and stops after this many seconds */
const ROLL = [1.5, 1];
const BACK_SECONDS = 1.5;
/** Seconds from one kick to the next: the ball is back at his foot exactly then. */
export const BALL_CYCLE = 4.6;

/** Where the ball is `seconds` after the foot touched it: distance `along` the kick and
    height `up` of its centre above where it rests. Before a kick and after a round: at rest.
    `reach` shortens the way along, for screens too narrow to show all of it. */
export function ballAt(seconds: number, out: { along: number; up: number }, reach = 1) {
  out.along = 0;
  out.up = 0;
  if (!(seconds > 0) || seconds >= BALL_CYCLE) return out;
  let left = seconds;
  for (let hop = 0; hop < HOPS.length && left >= 0; hop++) {
    const [up, forward] = HOPS[hop];
    const air = (2 * up) / GRAVITY;
    const flown = Math.min(left, air);
    out.along += forward * flown;
    out.up = up * flown - (GRAVITY * flown * flown) / 2;
    left -= air;
  }
  if (left >= 0) {
    const rolled = Math.min(left, ROLL[1]);
    out.up = 0;
    out.along += ROLL[0] * (rolled - (rolled * rolled) / (2 * ROLL[1]));
  }
  // the way back starts slowly and arrives rolling, ready to be kicked first time
  const back = (seconds - (BALL_CYCLE - BACK_SECONDS)) / BACK_SECONDS;
  if (back > 0) out.along *= 1 - back ** 1.5;
  out.along *= reach;
  return out;
}
