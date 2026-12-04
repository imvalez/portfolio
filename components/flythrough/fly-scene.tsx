"use client";

import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { PlayCounter } from "@/components/experience/play-counter";
import { emitFly } from "@/lib/experience";
import { scrollToStop, stopScroll } from "@/lib/fly-path";
import { flyQuality, flyTooSlow, type FlyQuality } from "@/lib/fly-quality";
import { Companion } from "./fly-actor";
import { Dust } from "./fly-dust";
import { Play } from "./fly-play";
import { FIREFLIES, caughtCount } from "./fly-play-state";
import { BG, FLOOR, FOV, HALF, OCCLUDED_OPACITY, ORANGE, STOPS, fadeStep, overlaps, projectedBox, ride, withManager, type Box, type Spot } from "./fly-ride";

/** Lazily loaded half of FlyStage: the only module of the home that pulls three.js. */

export type FlyScreen = { src: string; accent: string; extras: string[] };
export { OCCLUDED_OPACITY };

const SCREEN: [number, number] = [4.8, 3];
const SCREEN_BOX = new THREE.Box3(
  new THREE.Vector3(-(SCREEN[0] + 0.12) / 2, -(SCREEN[1] + 0.12) / 2, 0),
  new THREE.Vector3((SCREEN[0] + 0.12) / 2, (SCREEN[1] + 0.12) / 2, 0),
);
/* One screen per project, along a gently curving corridor. */
const CENTERS = [new THREE.Vector3(0, 0, -10), new THREE.Vector3(3, 0, -24), new THREE.Vector3(-2.5, 0, -38)];
/* how deep each screen stands: a firefly behind one shows once the camera is through it */
const WALLS = CENTERS.map((center) => center.z);
/* Two smaller real screens per project, below the main one, a little behind it and
   turned inwards. The gap between them is where the companion stands. */
const EXTRA_SCALE = 0.4;
const EXTRAS = [
  { offset: new THREE.Vector3(-1.44, -2.5, -0.5), turn: 0.2 },
  { offset: new THREE.Vector3(1.44, -2.5, -0.5), turn: -0.2 },
];
/* cluster height (main top to extras bottom) and the y of its middle, relative to CENTERS */
const CLUSTER = { height: 4.9, middle: -0.8 };
/* Size of the companion (the model is 2 units tall) and how he faces at the three projects. */
const SIZE = 0.8;
const BOOTH_YAW = [1, -Math.PI / 2];
/* Frames of light the camera flies through, as positions along the ride (in stops). */
const GATES = [1.62, 1.8, 2.62, 2.8, 3.62, 3.85, 4.25, 4.5, 4.75];
const TEXT_SELECTOR = "[data-fly-text], .site-header";
/* After this long without scroll or pointer the scene stops drawing until the next input. */
const SLEEP_MS = 30000;
const DUST = "#9aaac3";
const BG_COLOR = new THREE.Color(BG);
const RING_FLASH = new THREE.Color("#ffd0a3");
const RING_SEGMENTS = 96;
const UP = new THREE.Vector3(0, 1, 0);
const NO_POINTER = new THREE.Vector2();

declare global {
  // read by tests/compatibility.browser.mjs to check the text rule at many scroll positions
  interface Window {
    __flyPanels?: { rect: Box; opacity: number }[];
  }
}

/** Text blocks currently on screen, in viewport pixels. */
function textBoxes(): Box[] {
  const { innerWidth: width, innerHeight: height } = window;
  return [...document.querySelectorAll<HTMLElement>(TEXT_SELECTOR)]
    .map((element) => element.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < height && r.right > 0 && r.left < width);
}

const ray = new THREE.Vector3();
const forward = new THREE.Vector3();
const facing = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(to.x - from.x, to.z - from.z);

/** World point seen at (x, y) of a camera's view, -1..1: on the floor when the floor
    is nearer than `reach`, otherwise in the air at `reach`. */
function place(camera: THREE.Camera, x: number, y: number, reach: number) {
  ray.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize();
  const hit = ray.y < 0 ? (FLOOR - camera.position.y) / ray.y : Infinity;
  return camera.position.clone().addScaledVector(ray, Math.min(hit, reach));
}

/**
 * Everything that depends on the shape of the viewport. Camera keyframes come two
 * per stop, so CatmullRom's uniform parameter lines up with the stops: intro,
 * approach, then per project focus → through the screen, then about and contact in
 * front of the end ring. Then the companion's spot at each stop and the gates.
 */
function layout(aspect: number) {
  const wide = aspect >= 1;
  // wide: the screenshot takes about half the width, right of the text card;
  // narrow: it fills the width (with a margin), the extras below it, above the card
  const share = wide ? 0.48 : 0.87;
  // wide: also keep the whole cluster within about 78% of the height, below the header
  const distance = Math.max(SCREEN[0] / share / aspect, wide ? CLUSTER.height / 0.78 : 0) / (2 * HALF);
  const shift = wide
    ? // cluster centred a little below the middle (5% of the height), clear of the header
      new THREE.Vector3(-0.22 * 2 * distance * HALF * aspect, CLUSTER.middle + 0.05 * 2 * distance * HALF, 0)
    : // phone: the cluster sits in the middle, between the header and the card below
      new THREE.Vector3(0, CLUSTER.middle, 0);
  // the last stretch looks at the far end of the corridor; lower on phones, where the text takes the bottom
  const end = new THREE.Vector3(0, wide ? -0.6 : -3, -72);
  // the ride starts at eye level, two units above the floor
  const pos: THREE.Vector3[] = [new THREE.Vector3(0, FLOOR + 2, 9), new THREE.Vector3(0, -0.6, 3)];
  // intro: aim left of the first screen (wide) so it sits right of the hero text,
  // or above it (narrow) so it sits below the text
  const look: THREE.Vector3[] = [
    // a tablet held upright has room under the hero text: the whole first cluster fits there
    CENTERS[0].clone().add(wide ? new THREE.Vector3(-4.5, 0, 0) : new THREE.Vector3(0, aspect < 0.6 ? 6.8 : 3.4, 0)),
    CENTERS[0].clone().add(shift),
  ];
  CENTERS.forEach((center, index) => {
    pos.push(center.clone().add(shift).add(new THREE.Vector3(0, 0, distance)));
    look.push(center.clone().add(shift));
    pos.push(center.clone().add(new THREE.Vector3(0, 0, -1.2)));
    look.push((CENTERS[index + 1] ?? end).clone());
  });
  pos.push(new THREE.Vector3(0, FLOOR + 1.75, -52), new THREE.Vector3(0, FLOOR + 1.75, -58), new THREE.Vector3(0, FLOOR + 1.85, -63));
  look.push(end.clone(), end.clone(), end.clone());
  const path = new THREE.CatmullRomCurve3(pos);

  // a still camera at one keyframe, to turn screen positions into places in the world
  const eye = (keyframe: number) => {
    const camera = new THREE.PerspectiveCamera(FOV, aspect, 0.1, 140);
    camera.position.copy(pos[keyframe]);
    camera.lookAt(look[keyframe]);
    camera.updateMatrixWorld();
    return camera;
  };
  const stand = (camera: THREE.Camera, x: number, y: number, reach: number, yaw?: number): Spot => {
    const at = place(camera, x, y, reach);
    return { pos: at, yaw: yaw ?? facing(at, camera.position), scale: SIZE };
  };
  const last = eye(STOPS * 2);
  const booths: Spot[] = CENTERS.map((center, index) => {
    const at = new THREE.Vector3(center.x, FLOOR, center.z - 0.3);
    return { pos: at, yaw: BOOTH_YAW[index] ?? facing(at, pos[2 + index * 2]), scale: SIZE };
  });
  const spots: Spot[] = [
    // intro: bottom right, clear of the hero text. Narrow: the text fills the first screen,
    // so he already waits at the first project and greets there
    wide ? stand(eye(0), 0.78, -0.8, 12) : booths[0],
    ...booths,
    // about: on his way to the ring, right of the panel (wide) or above it (narrow)
    stand(eye(8), wide ? 0.4 : 0.1, wide ? -0.55 : -0.3, 14, Math.PI),
    // contact: replaced by the measured slot (seat)
    stand(last, 0.5, -0.6, 6),
  ];
  const gates = GATES.map((stop) => {
    const at = path.getPoint(stop / STOPS);
    return new THREE.Matrix4().lookAt(at, path.getPoint((stop + 0.05) / STOPS), UP).setPosition(at).scale(new THREE.Vector3(4.1, 2.7, 1));
  });
  return { path, target: new THREE.CatmullRomCurve3(look), last, spots, gates, greet: wide ? 0 : 1 };
}

/** Puts the companion and the end ring where the contact slot shows on screen, as
    seen from the last camera keyframe. Slot centre and size are in viewport pixels. */
function seat(camera: THREE.Camera, spots: Spot[], x: number, y: number, w: number, h: number, width: number, height: number) {
  ray.set((x / width) * 2 - 1, 1 - (y / height) * 2, 0.5).unproject(camera).sub(camera.position).normalize();
  const along = ray.dot(camera.getWorldDirection(forward));
  // world units per pixel at a given depth
  const unit = (depth: number) => (2 * depth * HALF) / height;
  ride.ring.pos.copy(camera.position).addScaledVector(ray, 9 / along);
  ride.ring.radius = (Math.min(w, h) / 2) * unit(9);
  const spot = spots[STOPS];
  spot.scale = Math.min(1.1, (h * unit(6)) / 2.3, (w * unit(6)) / 1.4);
  // the slot's middle is his waist
  spot.pos.copy(camera.position).addScaledVector(ray, 6 / along).y -= spot.scale;
  spot.yaw = facing(spot.pos, camera.position);
  spots[STOPS - 1].yaw = facing(spots[STOPS - 1].pos, ride.ring.pos);
}

type Layout = ReturnType<typeof layout>;

/** Scroll → camera, plus everything the rest of the scene reads from `ride`. */
function Rig({ rig, colors, pieces, onSlow }: { rig: Layout; colors: THREE.Color[]; pieces: number; onSlow: () => void }) {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);
  const stops = useRef<number[]>([]);
  const goal = useRef(0);
  const current = useRef<number | null>(null);
  const state = useRef({ nearest: -1, shown: 0, entry: 1, time: 0, frames: 0, sway: new THREE.Vector2(), look: new THREE.Vector3() });

  useEffect(() => {
    ride.spots = rig.spots;
    ride.greet = rig.greet;
    const slot = document.querySelector<HTMLElement>("[data-fly-actor-slot]");
    const measure = () => {
      const viewport = window.innerHeight;
      const maxScroll = document.documentElement.scrollHeight - viewport;
      // phones (same breakpoint as flythrough.css): focus on the empty top padding, where only the screenshot shows
      const phone = window.innerWidth <= 900;
      const header = document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0;
      stops.current = [...document.querySelectorAll<HTMLElement>("[data-fly-stop]")].map((section) => {
        // the section with the slot is in focus when the slot sits right under the header
        if (slot && section.contains(slot)) {
          return Math.min(Math.max(slot.getBoundingClientRect().top + window.scrollY - header - 16, 0), maxScroll);
        }
        const box = section.getBoundingClientRect();
        const padding = parseFloat(getComputedStyle(section).paddingTop);
        const focus = phone && padding > viewport / 3 ? padding : box.height;
        return stopScroll(box.top + window.scrollY, focus, viewport, maxScroll);
      });
      read();
    };
    // outside the frame loop: measuring forces layout
    const readTexts = () => {
      ride.texts = textBoxes();
    };
    const read = () => {
      readTexts();
      goal.current = Math.min(scrollToStop(window.scrollY, stops.current), STOPS);
      const box = slot?.getBoundingClientRect();
      if (box?.width) {
        // where the slot is at the last stop; past it (the footer) he rides up with the page
        const y = box.top + box.height / 2 + Math.min(0, window.scrollY - (stops.current[STOPS] ?? 0));
        seat(rig.last, rig.spots, box.left + box.width / 2, y, box.width, box.height, window.innerWidth, window.innerHeight);
      }
      invalidate();
    };
    // mouse only: touch never moves the camera or the dust
    const move = (event: PointerEvent) => {
      if (event.pointerType === "mouse") ride.pointer.set((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2);
    };
    const leave = () => ride.pointer.set(9, 9);
    const layoutChange = new ResizeObserver(measure);
    layoutChange.observe(document.body);
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    measure();
    // shortcut: Reveal and other animations move texts without any event, so they are re-read on a timer
    // (up to 200ms behind); an event from whoever moves them would replace it
    const settle = window.setInterval(readTexts, 200);
    return () => {
      window.clearInterval(settle);
      layoutChange.disconnect();
      window.removeEventListener("scroll", read);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [rig, invalidate]);

  useEffect(
    () => () => {
      ride.ready = false;
    },
    [],
  );

  useFrame((_, delta) => {
    const s = state.current;
    // never 0: the speed divides by it
    const dt = Math.max(Math.min(delta, 0.1), 1e-4);
    const now = current.current ?? goal.current;
    const next = now + (goal.current - now) * (1 - Math.exp(-dt * 5));
    current.current = Math.abs(goal.current - next) < 1e-4 ? goal.current : next;
    ride.stop = current.current;
    ride.speed = (current.current - now) / dt;
    const leg = Math.min(Math.floor(ride.stop), STOPS - 1);
    ride.pulse = Math.sin(Math.PI * (ride.stop - leg)) ** 4;

    const t = ride.stop / STOPS;
    rig.path.getPoint(t, camera.position);
    camera.lookAt(rig.target.getPoint(t, s.look));
    // entry: once everything is loaded the camera glides in from further back
    if (ride.ready) s.entry = Math.max(0, s.entry - dt / 2);
    const back = s.entry ** 3;
    // parallax: the mouse moves the camera a little around what it looks at
    s.sway.lerp(ride.pointer.x < 5 ? ride.pointer : NO_POINTER, 1 - Math.exp(-dt * 3));
    camera.translateX(s.sway.x * 0.3);
    camera.translateY(s.sway.y * 0.18 + back * 1.2);
    camera.translateZ(back * 7);
    camera.lookAt(s.look);
    camera.updateMatrixWorld();

    // accent of the stop ahead, changing half way; fog and sky take a hint of it, more in the passage
    ride.accent.copy(colors[leg]).lerp(colors[leg + 1], THREE.MathUtils.smoothstep(ride.stop - leg, 0.3, 0.7));
    (scene.background as THREE.Color).copy(BG_COLOR).lerp(ride.accent, 0.004 + 0.018 * ride.pulse);
    scene.fog?.color.copy(scene.background as THREE.Color);

    const nearest = Math.round(ride.stop);
    if (nearest !== s.nearest) emitFly("fly:stop", { index: (s.nearest = nearest) });

    if (!ride.ready && ride.mounted >= pieces && ++s.shown > 2) {
      // the frame before this one was drawn with every asset
      ride.ready = true;
      emitFly("fly:progress", { loaded: 1 });
      emitFly("fly:ready", null);
    }
    // first seconds after the entry: too slow means the light version (pauses do not count)
    if (ride.ready && s.time < 5 && delta < 0.25) {
      s.time += delta;
      if (s.time > 2) s.frames++;
      if (s.time >= 5 && flyTooSlow(s.frames, s.time - 2)) onSlow();
    }
    if (current.current !== goal.current || s.entry > 0) invalidate();
  });

  return <Gates matrices={rig.gates} colors={colors} />;
}

/** Frames of light along the way, in the accent of the stop they lead to: one draw call. */
function Gates({ matrices, colors }: { matrices: THREE.Matrix4[]; colors: THREE.Color[] }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const light = useRef<THREE.MeshBasicMaterial>(null);
  // they brighten while the camera goes through a screen: the passage from one stop to the next
  useFrame(() => {
    if (light.current) light.current.opacity = 0.4 + 0.45 * ride.pulse;
  });
  useLayoutEffect(() => {
    const frames = mesh.current;
    if (!frames) return;
    matrices.forEach((matrix, index) => {
      frames.setMatrixAt(index, matrix);
      frames.setColorAt(index, colors[Math.ceil(GATES[index])]);
    });
    frames.instanceMatrix.needsUpdate = true;
    if (frames.instanceColor) frames.instanceColor.needsUpdate = true;
  }, [matrices, colors]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, GATES.length]} frustumCulled={false}>
      {/* a ring with four segments is a square frame; the matrix stretches it to the screens' shape */}
      <ringGeometry args={[0.992, 1, 4, 1, Math.PI / 4]} />
      <meshBasicMaterial ref={light} transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </instancedMesh>
  );
}

/** The end ring, behind the companion in the contact slot; in high quality two arcs turn around it.
    Always whole; the fireflies caught along the ride (fly-play) add a brighter arc on it, closed
    with all of them, and then a flash. A reward, never a gate. */
function EndRing({ extras }: { extras: boolean }) {
  const group = useRef<THREE.Group>(null);
  const lit = useRef<THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>>(null);
  const outer = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  const share = useRef(0);
  useFrame((_, delta) => {
    if (!group.current || !lit.current) return;
    const dt = Math.min(delta, 0.1);
    const flash = Math.max(0, 1 - ride.party / 1.4);
    group.current.position.copy(ride.ring.pos);
    group.current.scale.setScalar((ride.ring.radius / 2.42) * (1 + 0.07 * Math.sin(Math.PI * flash)));
    share.current += (caughtCount() / FIREFLIES - share.current) * (1 - Math.exp(-dt * 3));
    // six indices per segment: the lit arc grows from the top
    lit.current.geometry.setDrawRange(0, Math.round(share.current * RING_SEGMENTS) * 6);
    lit.current.material.color.copy(RING_FLASH).multiplyScalar(1 + 0.5 * flash);
    if (outer.current) outer.current.rotation.z += dt * 0.12;
    if (inner.current) inner.current.rotation.z -= dt * 0.2;
  });
  return (
    <group ref={group}>
      <mesh>
        <ringGeometry args={[2.3, 2.42, RING_SEGMENTS]} />
        <meshBasicMaterial color={ORANGE} toneMapped={false} />
      </mesh>
      {/* a hair in front, so the two never flicker */}
      <mesh ref={lit} position-z={0.01}>
        <ringGeometry args={[2.3, 2.42, RING_SEGMENTS, 1, Math.PI / 2]} />
        <meshBasicMaterial toneMapped={false} />
      </mesh>
      {extras ? (
        <>
          <mesh ref={outer}>
            <ringGeometry args={[2.62, 2.65, 96, 1, 0, Math.PI * 1.3]} />
            <meshBasicMaterial color={ORANGE} transparent opacity={0.6} toneMapped={false} />
          </mesh>
          <mesh ref={inner}>
            <ringGeometry args={[2.08, 2.11, 96, 1, 0, Math.PI * 0.7]} />
            <meshBasicMaterial color="#ffd0a3" transparent opacity={0.8} toneMapped={false} />
          </mesh>
        </>
      ) : null}
    </group>
  );
}

type ScreenProps = { src: string; accent: string; position: THREE.Vector3; turn?: number; scale?: number; index: number };

function Screen({ src, accent, position, turn = 0, scale = 1, index }: ScreenProps) {
  const texture = useLoader(THREE.TextureLoader, src, withManager);
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.MeshBasicMaterial>(null);
  const frame = useRef<THREE.MeshBasicMaterial>(null);
  const visibility = useRef(1);
  const invalidate = useThree((state) => state.invalidate);
  // demand frameloop: draw once the screenshot has arrived
  useEffect(() => {
    ride.mounted++;
    invalidate();
    return () => {
      ride.mounted--;
    };
  }, [texture, invalidate]);
  useFrame(({ camera, size }, delta) => {
    // fade the screen out as the camera passes through it, so "entering" never shows a clipped plane
    const gap = camera.position.z - position.z;
    // gone before it grows past the view: a huge faded screen reads as a smear
    const passing = THREE.MathUtils.clamp((gap - 2) / 3.5, 0, 1);
    if (!group.current) return;
    const rect = projectedBox(group.current, SCREEN_BOX, camera, size.width, size.height);
    visibility.current = fadeStep(visibility.current, passing > 0 && ride.texts.some((text) => overlaps(rect, text)), delta);
    if (visibility.current !== 1) invalidate();
    // phones: the hero fills the first screen, so behind it not even a ghost
    const hidden = ride.stop < 0.5 && size.width < size.height * 0.6 && ride.texts.some((text) => text.bottom > 120 && overlaps(rect, text));
    const opacity = hidden ? 0 : passing * visibility.current;
    if (material.current) material.current.opacity = opacity;
    if (frame.current) frame.current.opacity = opacity * 0.9;
    (window.__flyPanels ??= [])[index] = { rect, opacity };
  });

  return (
    <group ref={group} position={position} rotation-y={turn} scale={scale}>
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[SCREEN[0] + 0.12, SCREEN[1] + 0.12]} />
        <meshBasicMaterial ref={frame} color={accent} transparent toneMapped={false} />
      </mesh>
      <mesh>
        <planeGeometry args={SCREEN} />
        <meshBasicMaterial
          ref={material}
          map={texture}
          map-colorSpace={THREE.SRGBColorSpace}
          map-anisotropy={4}
          transparent
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/** Everything inside the canvas: it needs the viewport size, which only exists there. */
function World({ screens, quality, onSlow }: { screens: FlyScreen[]; quality: FlyQuality; onSlow: () => void }) {
  const aspect = useThree((state) => state.size.width / state.size.height);
  const rig = useMemo(() => layout(aspect), [aspect]);
  const accents = screens.map((screen) => screen.accent).join();
  // one colour per stop: intro, the three projects, then the orange of the ring
  const colors = useMemo(() => [DUST, ...accents.split(","), ORANGE, ORANGE, ORANGE, ORANGE].slice(0, STOPS + 1).map((c) => new THREE.Color(c)), [accents]);
  const high = quality === "high";
  const panels = screens.flatMap((screen, project) => [
    <Suspense key={screen.src} fallback={null}>
      <Screen src={screen.src} accent={screen.accent} position={CENTERS[project]} index={project * 3} />
    </Suspense>,
    ...screen.extras.slice(0, EXTRAS.length).map((src, k) => (
      <Suspense key={src} fallback={null}>
        <Screen
          src={src}
          accent={screen.accent}
          position={CENTERS[project].clone().add(EXTRAS[k].offset)}
          turn={EXTRAS[k].turn}
          scale={EXTRA_SCALE}
          index={project * 3 + 1 + k}
        />
      </Suspense>
    )),
  ]);
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 12, 48]} />
      <hemisphereLight args={["#cfdcff", "#0b1220", 1.5]} />
      <directionalLight position={[-3, 6, 5]} intensity={2.2} />
      {/* panels plus the three models of the companion */}
      <Rig rig={rig} colors={colors} pieces={panels.length + 3} onSlow={onSlow} />
      <Dust count={high ? 1600 : 600} />
      <gridHelper args={[220, 110, "#1f3152", "#111c31"]} position={[0, FLOOR, -30]} />
      {panels}
      <Suspense fallback={null}>
        <Companion accents={accents.split(",")} extras={high} />
      </Suspense>
      <EndRing extras={high} />
      <Play rig={rig} walls={WALLS} accents={accents.split(",")} extras={high} />
    </>
  );
}

export function FlyScene({ screens, onError }: { screens: FlyScreen[]; onError: () => void }) {
  const [quality, setQuality] = useState<FlyQuality>(() =>
    flyQuality({
      memory: (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
      cores: navigator.hardwareConcurrency,
      coarse: window.matchMedia("(pointer: coarse)").matches,
      width: window.innerWidth,
    }),
  );
  const onSlow = useCallback(() => setQuality("low"), []);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.flyQuality = quality;
    return () => {
      delete root.dataset.flyQuality;
    };
  }, [quality]);

  /* Draw every frame only while it matters: never with the tab hidden, and on demand
     (scroll still redraws) after a while without any input. */
  const [loop, setLoop] = useState<"always" | "demand" | "never">("always");
  useEffect(() => {
    let sleep = 0;
    const wake = () => {
      window.clearTimeout(sleep);
      if (document.hidden) return setLoop("never");
      setLoop("always");
      sleep = window.setTimeout(() => setLoop("demand"), SLEEP_MS);
    };
    const events = ["scroll", "pointermove", "pointerdown", "visibilitychange"];
    for (const name of events) document.addEventListener(name, wake, { passive: true });
    wake();
    return () => {
      window.clearTimeout(sleep);
      for (const name of events) document.removeEventListener(name, wake);
    };
  }, []);

  return (
    <>
    {/* the counter of the games is HTML above the page; the stage itself stays behind it */}
    {createPortal(<PlayCounter />, document.body)}
    <Canvas
      // phones cap at 1.5 (docs/riferimenti-3d.md, consiglio 1); the light version draws one pixel per CSS pixel
      dpr={quality === "high" ? [1, 1.5] : 1}
      frameloop={loop}
      camera={{ fov: FOV, near: 0.1, far: 140, position: [0, FLOOR + 2, 16] }}
      // phones: no antialiasing, the DPR cap already keeps edges clean
      gl={{ antialias: window.innerWidth >= 768 && quality === "high", powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", onError, { once: true });
      }}
    >
      <World screens={screens.slice(0, CENTERS.length)} quality={quality} onSlow={onSlow} />
    </Canvas>
    </>
  );
}
