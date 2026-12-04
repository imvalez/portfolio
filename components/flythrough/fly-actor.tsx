"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useFrame, useLoader, type ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { playSound } from "@/lib/sound";
import { BALL_CYCLE, ballAt, gazePitch, gazeYaw } from "./fly-actor-moves";
import { hopHeight, play, score, spinAngle } from "./fly-play-state";
import { HALF, ORANGE, STOPS, fadeStep, overlaps, projectedBox, ride, withManager, type Box } from "./fly-ride";

/* The companion of the ride: the CC0 character with the orange hoodie and the small
   props of each stop (sources and licences in public/models). Decoration only. */

declare global {
  // read by tests/compatibility.browser.mjs: the text rule holds for the companion too
  interface Window {
    __flyActor?: { rect: Box; opacity: number };
    __flyProps?: Record<string, { rect: Box; opacity: number }>;
  }
}

const WAVE_SECONDS = 3.3;
/* What he does once he stands at a stop, after the greeting (at ride.greet and at the last
   stop he waves first). `base` loops; every `every` seconds, `at` seconds in, he plays
   `clip` for `length` seconds at `rate` times its speed. */
type Routine = { base: string; every: number; clip?: string; at: number; length: number; rate: number };
const ROUTINES: Routine[] = [
  // intro: he waves again now and then, for whoever has not scrolled yet
  { base: "idle", every: 14, clip: "wave", at: 10, length: WAVE_SECONDS, rate: 1 },
  // PDM: he types
  { base: "work", every: 1, at: 0, length: 0, rate: 1 },
  // MatchPro: one kick, then he watches the ball go and come back
  { base: "idle", every: BALL_CYCLE, clip: "kick", at: 0.3, length: 1.25, rate: 1 },
  // fitness: he picks the dumbbell up, curls it three times, puts it down and rests
  { base: "idle", every: 10.5, clip: "lift", at: 0.6, length: 8, rate: 1 },
  // about: turned to the visitor, an unhurried open hand towards the panel
  { base: "idle", every: 9, clip: "point", at: 0.8, length: 2.4, rate: 0.52 },
  // contact: the same open hand, towards the email card
  { base: "idle", every: 12, clip: "point", at: 1.5, length: 2.4, rate: 0.52 },
];
/* Numbers of the model, printed by scripts/prepare-human.mjs (model units: he is 2 tall).
   Ground covered by one walk or run cycle; the kick's contact; the seconds of the lift. */
const STRIDE = 1.76;
const RUN_STRIDE = 2.3;
/* cycles per second: faster than this he would only blur, so on a very fast scroll he slides a little */
const CADENCE = 2.6;
const KICK_CONTACT = 0.55 * 1.25;
const LIFT = { grab: 1, release: 7, effort: [1.2, 2.3, 3.5, 4.7] };
/* seconds he waits before kicking again, once the visitor has given the ball back (fly-play) */
const BALL_PAUSE = 2.5;
/* the three curls of the lift: the arm is up at each `tops`; from `again` one curl back is the same pose (fly-play) */
const CURLS = { tops: [2.8, 4, 5.2], again: 5.9, length: 1.21 };
/* centre of the dumbbell's bar: in the right wrist bone when held, beside him on the floor otherwise */
const GRIP = new THREE.Vector3(0, 0.001164, -0.000326);
const WEIGHT_REST = new THREE.Vector3(-0.27, 0.12, 0.44);
export const BALL_REST = new THREE.Vector3(-0.13, 0.16, 0.72);
/* the kick goes a little towards the camera, so the ball passes in front of the small screens */
const BALL_DRIFT = 0.18;
/* on upright screens the whole way of the kick would leave the view */
const NARROW_REACH = 0.45;
/* seconds the last touch keeps his eyes */
const TOUCH_SECONDS = 4;

const box = (min: [number, number, number], max: [number, number, number]) =>
  new THREE.Box3(new THREE.Vector3(...min), new THREE.Vector3(...max));
const BODY = box([-0.55, 0, -0.55], [0.55, 2.05, 0.55]);
const DESK = box([-0.55, 0, 0.1], [0.55, 1.6, 0.8]);
const BALL = box([-0.17, -0.17, -0.17], [0.17, 0.17, 0.17]);
const WEIGHT = box([-0.2, -0.12, -0.12], [0.2, 0.12, 0.12]);

const UP = new THREE.Vector3(0, 1, 0);
const inverse = new THREE.Matrix4();
const size = new THREE.Vector3();
const centre = new THREE.Vector3();
const target = new THREE.Vector3();
const point = new THREE.Vector3();
const rest = new THREE.Vector3();
const turn = new THREE.Quaternion();
const lying = new THREE.Quaternion();
const euler = new THREE.Euler();
const aim = new THREE.Vector2();
const ball = { along: 0, up: 0 };

/** Scales a loaded model so its largest side is `reach`, centred, standing on y = 0
    (or centred there too). Running it again on the same model changes nothing. */
function fit(object: THREE.Object3D, reach: number, centred = false) {
  const bounds = new THREE.Box3().setFromObject(object);
  // measured in the parent's space, so a placed parent does not count
  if (object.parent) bounds.applyMatrix4(inverse.copy(object.parent.matrixWorld).invert());
  const scale = reach / Math.max(...bounds.getSize(size).toArray());
  bounds.getCenter(centre);
  object.scale.multiplyScalar(scale);
  object.position.multiplyScalar(scale).sub(centre.set(centre.x, centred ? centre.y : bounds.min.y, centre.z).multiplyScalar(scale));
}

/** Prepares the loaded models once they are in the scene: sizes, see-through materials, the animation mixer. */
function rigUp(human: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }, laptop: THREE.Object3D, ball: THREE.Object3D) {
  for (const scene of [human.scene, laptop, ball]) {
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      // moving limbs must survive tight camera crops
      if (mesh.isMesh) mesh.frustumCulled = false;
      // opacity is what the text rule changes
      if (mesh.material) (mesh.material as THREE.Material).transparent = true;
    });
  }
  fit(laptop, 0.6);
  fit(ball, 0.32, true);
  const mixer = new THREE.AnimationMixer(human.scene);
  const actions: Record<string, THREE.AnimationAction> = {};
  for (const clip of human.animations) {
    actions[clip.name] = mixer.clipAction(clip).play().setEffectiveWeight(0);
    // only the two loops he rests in run on the clock: steps follow the ground he covers, the rest follows his routine
    actions[clip.name].paused = clip.name !== "idle" && clip.name !== "work";
  }
  actions.idle.setEffectiveWeight(1);
  // the head and the neck share each turn of his eyes: [bone, the pose the mixer last wrote, share]
  const look = [["Head", 0.6], ["Neck", 0.4]].flatMap(([name, share]) => {
    const bone = human.scene.getObjectByName(name as string);
    return bone ? [{ bone, pose: bone.quaternion.clone(), share: share as number }] : [];
  });
  return { mixer, actions, names: Object.keys(actions), look, wrist: human.scene.getObjectByName("WristR"), body: human.scene };
}

/** A group that follows the text rule: it drops behind any text block its box touches. */
export function Faded({ box, report, children, ...props }: ThreeElements["group"] & { box: THREE.Box3; report: string }) {
  const group = useRef<THREE.Group>(null);
  const opacity = useRef(1);
  // collected once, again only after a render (the children may have changed); `written` is the opacity they hold
  const materials = useRef<THREE.Material[] | null>(null);
  const written = useRef(1);
  useLayoutEffect(() => {
    materials.current = null;
  });
  useFrame(({ camera, size }, delta) => {
    if (!group.current) return;
    const rect = projectedBox(group.current, box, camera, size.width, size.height);
    // in the contact slot he scrolls with the page: the header, opaque and full width, simply covers him
    const slot = report === "actor" && ride.stop > STOPS - 0.05;
    const covered = ride.texts.some((text) => overlaps(rect, text) && !(slot && text.top <= 0 && text.right - text.left > size.width - 20));
    opacity.current = fadeStep(opacity.current, covered, delta);
    const fresh = !materials.current;
    if (!materials.current) {
      const found: THREE.Material[] = (materials.current = []);
      group.current.traverse((object) => {
        const material = (object as THREE.Mesh).material as THREE.Material | undefined;
        if (!material) return;
        material.userData.full ??= material.opacity;
        found.push(material);
      });
    }
    if (fresh || written.current !== opacity.current) {
      written.current = opacity.current;
      materials.current.forEach((material) => (material.opacity = material.userData.full * opacity.current));
    }
    // fly-play: where the visitor can touch it
    const target = (play.targets[report] ??= { rect, opacity: 0 });
    target.rect = rect;
    target.opacity = opacity.current;
    if (report === "actor") window.__flyActor = { rect, opacity: opacity.current };
    else (window.__flyProps ??= {})[report] = { rect, opacity: opacity.current };
  });
  return (
    <group ref={group} {...props}>
      {children}
    </group>
  );
}

export function Companion({ accents, extras }: { accents: string[]; extras: boolean }) {
  const [human, laptop, ball3d] = useLoader(
    GLTFLoader,
    ["/models/human/portfolio-human.glb", "/models/laptop.glb", "/models/soccer-ball.glb"],
    withManager,
  );
  const actor = useRef<THREE.Group>(null);
  const booths = useRef<(THREE.Group | null)[]>([]);
  const rolling = useRef<THREE.Group>(null);
  const weight = useRef<THREE.Group>(null);
  const state = useRef({
    stop: 0, placed: false, walked: 0, heading: 0, nearest: -1, settled: false, ready: false, since: 0,
    clock: 0, kicked: -99, acted: 0, key: 0, hold: 0, gaze: new THREE.Vector2(), cycling: true, was: "",
  });

  const rigged = useRef<ReturnType<typeof rigUp> | null>(null);
  useEffect(() => {
    const rig = rigUp(human, laptop.scene, ball3d.scene);
    rigged.current = rig;
    ride.mounted += 3;
    return () => {
      rig.mixer.stopAllAction();
      rig.mixer.uncacheRoot(human.scene);
      rigged.current = null;
      ride.mounted -= 3;
    };
  }, [human, laptop, ball3d]);

  // a touch (or a pen) moves only his eyes: the camera and the dust keep following the mouse alone
  useEffect(() => {
    const touch = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      ride.touch.point.set((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2);
      ride.touch.at = performance.now();
    };
    window.addEventListener("pointerdown", touch, { passive: true });
    window.addEventListener("pointermove", touch, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", touch);
      window.removeEventListener("pointermove", touch);
    };
  }, []);

  useFrame(({ camera, size: view }, delta) => {
    const group = actor.current;
    const spots = ride.spots;
    const s = state.current;
    if (!group || !rigged.current || spots.length <= STOPS) return;
    const { mixer, actions, names, look, wrist, body } = rigged.current;
    // never 0: the pace divides by it
    const dt = Math.max(Math.min(delta, 0.1), 1e-4);
    s.clock += dt;

    // between two stops: he leaves at once and arrives gently, ahead of the camera
    const leg = Math.min(Math.floor(ride.stop), STOPS - 1);
    const along = 1 - (1 - (ride.stop - leg)) ** 2;
    target.lerpVectors(spots[leg].pos, spots[leg + 1].pos, along);
    const scale = THREE.MathUtils.lerp(spots[leg].scale, spots[leg + 1].scale, along);
    // he walks only while the ride itself moves (the contact slot can also slide with the page)
    const step = s.placed && ride.stop !== s.stop ? target.distanceTo(group.position) : 0;
    const pace = step / dt / scale;
    const walk = THREE.MathUtils.clamp(pace, 0, 1);
    // a fast scroll makes him run
    const run = THREE.MathUtils.smoothstep(pace, 1.8, 3.2);
    if (step > 1e-4) s.heading = Math.atan2(target.x - group.position.x, target.z - group.position.z);
    group.position.copy(target);
    group.scale.setScalar(scale);
    const strides = s.walked;
    s.walked += Math.min(step / (THREE.MathUtils.lerp(STRIDE, RUN_STRIDE, run) * scale), dt * CADENCE);
    // each foot lands once per cycle
    if (walk > 0.5 && Math.floor(s.walked * 2) !== Math.floor(strides * 2)) playSound("step");
    s.stop = ride.stop;
    s.placed = true;

    const nearest = Math.round(ride.stop);
    // the contact section is tall: he turns to the visitor as soon as he is nearly in his slot
    const settled = Math.abs(ride.stop - nearest) < (nearest === STOPS ? 0.2 : 0.04);
    if (nearest !== s.nearest || settled !== s.settled || ride.ready !== s.ready) {
      s.nearest = nearest;
      s.settled = settled;
      s.ready = ride.ready;
      s.since = 0;
    }
    s.since += dt;

    // what he plays now, and for the clips of his routine at which second of the clip
    const routine = ROUTINES[nearest];
    const greeting = nearest === ride.greet || nearest === STOPS ? WAVE_SECONDS : 0;
    let doing = "idle";
    let second = 0;
    if (settled && s.since < greeting) {
      doing = "wave";
      second = s.since;
    } else if (settled) {
      const round = (s.since - greeting) % routine.every;
      doing = routine.clip && round >= routine.at && round < routine.at + routine.length ? routine.clip : routine.base;
      second = (round - routine.at) * routine.rate;
    }
    /* fly-play, what the visitor does to him. The ball in the visitor's hands: he waits, and
       starts his round again once it is back. A touch on the dumbbell: a set now, or one more curl. */
    const cycling = play.ball.mode === "cycle";
    if (cycling !== s.cycling && (s.cycling = cycling)) {
      // (a pause first: the ball lies at his foot, easy to take again)
      s.since = greeting - BALL_PAUSE;
      s.kicked = -99;
    }
    if (!cycling && doing === "kick") doing = "idle";
    if (play.curls > 0 && settled && nearest === 3) {
      if (doing !== "lift") {
        s.since = routine.at;
        play.curls--;
      } else if (s.was === "lift" && s.acted < CURLS.again && second >= CURLS.again) {
        s.since -= CURLS.length;
        second -= CURLS.length;
        play.curls--;
      }
    } else if (nearest !== 3) play.curls = 0;
    // the clip he was asked for goes over his routine
    if (play.clip.left > 0) {
      play.clip.left -= dt;
      // (never with the dumbbell in his hand)
      if (settled && doing !== "lift") {
        doing = play.clip.name;
        second = play.clip.second;
        play.clip.second += dt;
      }
    }
    const blend = 1 - Math.exp(-dt * 7);
    for (const name of names) {
      const action = actions[name];
      const goal = name === "walk" ? walk * (1 - run) : name === "run" ? walk * run : name === doing ? 1 - walk : 0;
      const now = action.getEffectiveWeight();
      // a loop that comes back starts from its first frame
      if (!action.paused && goal > 0 && now < 0.02) action.time = 0;
      action.setEffectiveWeight(now + (goal - now) * blend);
    }
    actions.walk.time = (s.walked % 1) * actions.walk.getClip().duration;
    actions.run.time = (s.walked % 1) * actions.run.getClip().duration;
    // the moments below count only within one clip (fly-play can change it from one frame to the next)
    const acted = doing === s.was ? s.acted : second;
    s.acted = second;
    s.was = doing;
    play.busy = doing === "lift";
    if (doing !== "idle" && doing !== "work") actions[doing].time = second % actions[doing].getClip().duration;

    // the moments of each action: the foot meets the ball, an effort with the dumbbell, a key now and then
    if (doing === "kick" && acted < KICK_CONTACT && second >= KICK_CONTACT) {
      s.kicked = s.clock;
      playSound("kick");
    }
    if (doing === "lift") for (const moment of LIFT.effort) if (acted < moment && second >= moment) playSound("lift");
    if (doing === "lift") for (const top of CURLS.tops) if (acted < top && second >= top) score("reps");
    if (actions.work.getEffectiveWeight() > 0.7 && (s.key -= dt) < 0) {
      s.key = 0.09 + Math.random() * 0.22;
      playSound("key");
    }

    // the mixer writes a bone only when its pose changes: take the last turn of the head off first
    for (const turned of look) turned.bone.quaternion.copy(turned.pose);
    mixer.update(dt);
    // fly-play: touched, he jumps or turns on himself
    body.position.y = hopHeight();
    body.rotation.y = spinAngle();
    play.hop.left -= dt;
    play.spin -= dt;

    /* His eyes follow a point of the screen (-1..1): the mouse, the last touch for a few
       seconds, otherwise up or down the way the page scrolls and, when it rests, the camera.
       The point is taken a little in front of him, towards the camera, and seen from his own frame. */
    point.copy(group.position);
    point.y += 1.7 * scale;
    point.applyMatrix4(camera.matrixWorldInverse);
    const depth = -point.z;
    if (depth > 0.5) {
      const wide = HALF * (camera as THREE.PerspectiveCamera).aspect;
      if (ride.pointer.x < 5) aim.copy(ride.pointer);
      else if (performance.now() - ride.touch.at < TOUCH_SECONDS * 1000) aim.copy(ride.touch.point);
      else aim.set(point.x / (depth * wide), point.y / (depth * HALF) - THREE.MathUtils.clamp(ride.speed, -0.6, 0.6));
      const near = depth * 0.65;
      point.set(aim.x * near * wide - point.x, aim.y * near * HALF - point.y, depth - near);
      point.applyQuaternion(camera.quaternion).applyAxisAngle(UP, -group.rotation.y);
      aim.set(gazeYaw(point.x, point.z), gazePitch(point.x, point.y, point.z));
    } else aim.set(0, 0);
    s.gaze.lerp(aim, 1 - Math.exp(-dt * 6));
    for (const turned of look) {
      turned.pose.copy(turned.bone.quaternion);
      // added on top of the pose the mixer has just written
      turned.bone.quaternion.multiply(turn.setFromEuler(euler.set(-s.gaze.y * turned.share, s.gaze.x * turned.share, 0, "YXZ")));
    }

    // standing: as the stop says; in "about" he turns round to the visitor, in the contact his body follows his eyes a little
    let yaw = group.rotation.y;
    if (walk > 0.3) yaw = s.heading;
    else if (settled && nearest === STOPS - 1) yaw = Math.atan2(camera.position.x - group.position.x, camera.position.z - group.position.z);
    else if (settled) yaw = spots[nearest].yaw + (nearest === STOPS ? s.gaze.x * 0.35 : 0);
    const off = yaw - group.rotation.y;
    group.rotation.y += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-dt * 6));

    for (let index = 0; index < booths.current.length; index++) {
      const booth = booths.current[index];
      const spot = spots[index + 1];
      if (!booth) continue;
      booth.position.copy(spot.pos);
      booth.rotation.y = spot.yaw;
      booth.scale.setScalar(spot.scale);
    }
    // the ball flies off at the contact frame of the kick and rolls back for the next one
    // (fly-play: in the visitor's hands and after a throw the ball goes where the game says)
    if (cycling) {
      ballAt(s.clock - s.kicked, ball, view.width < view.height ? NARROW_REACH : 1);
      play.ball.along = ball.along;
      play.ball.up = ball.up;
      play.ball.side = ball.along * BALL_DRIFT;
    }
    if (rolling.current) {
      rolling.current.position.set(BALL_REST.x + play.ball.side, BALL_REST.y + play.ball.up, BALL_REST.z + play.ball.along);
      rolling.current.rotation.x = play.ball.along / BALL_REST.y;
    }
    // the dumbbell lies beside him at the fitness stop; between the grab and the release of the lift it is in his hand
    const gym = spots[3];
    const held = doing === "lift" && second >= LIFT.grab && second < LIFT.release && actions.lift.getEffectiveWeight() > 0.5;
    s.hold += ((held ? 1 : 0) - s.hold) * (1 - Math.exp(-dt * 16));
    if (weight.current && wrist) {
      rest.copy(WEIGHT_REST).multiplyScalar(gym.scale).applyAxisAngle(UP, gym.yaw).add(gym.pos);
      // on the floor as in the hanging hand: the bar front to back, the bone's y pointing down
      lying.setFromEuler(euler.set(Math.PI, gym.yaw + Math.PI / 2, 0, "YXZ"));
      wrist.updateWorldMatrix(true, false);
      weight.current.position.copy(point.copy(GRIP).applyMatrix4(wrist.matrixWorld)).lerp(rest, 1 - s.hold);
      weight.current.quaternion.copy(wrist.getWorldQuaternion(turn)).slerp(lying, 1 - s.hold);
      weight.current.scale.setScalar(gym.scale);
    }
  });

  const metal = <meshStandardMaterial color="#2a3550" roughness={0.6} transparent />;
  return (
    <>
      <group ref={actor}>
        <Faded box={BODY} report="actor">
          <primitive object={human.scene} />
          {extras ? (
            <mesh rotation-x={-Math.PI / 2} position-y={0.03}>
              <ringGeometry args={[0.5, 0.56, 48]} />
              <meshBasicMaterial color={ORANGE} transparent opacity={0.7} toneMapped={false} />
            </mesh>
          ) : null}
        </Faded>
      </group>
      {/* 01: a standing desk with the computer, under his hands */}
      <group ref={(node) => void (booths.current[0] = node)}>
        <Faded box={DESK} report="desk">
          <mesh position={[0, 1.08, 0.45]}>
            <boxGeometry args={[0.95, 0.05, 0.5]} />
            {metal}
          </mesh>
          <mesh position={[0, 0.53, 0.58]}>
            <cylinderGeometry args={[0.035, 0.035, 1.06, 8]} />
            {metal}
          </mesh>
          <group position={[0, 1.105, 0.5]}>
            <primitive object={laptop.scene} />
          </group>
        </Faded>
      </group>
      {/* 02: the ball he kicks away */}
      <group ref={(node) => void (booths.current[1] = node)}>
        <group ref={rolling}>
          <Faded box={BALL} report="ball">
            <primitive object={ball3d.scene} />
          </Faded>
        </group>
      </group>
      {/* 03: a dumbbell made of three cylinders, its bar along x like the bone of the hand that closes on it */}
      <group ref={weight}>
        <Faded box={WEIGHT} report="dumbbell">
          <mesh rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.022, 0.022, 0.34, 10]} />
            {metal}
          </mesh>
          {[-0.14, 0.14].map((x) => (
            <mesh key={x} position-x={x} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.11, 0.11, 0.07, 20]} />
              <meshStandardMaterial color={accents[2] ?? ORANGE} roughness={0.5} transparent />
            </mesh>
          ))}
        </Faded>
      </group>
    </>
  );
}
