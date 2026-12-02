"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { scrollToStop, stopScroll } from "@/lib/fly-path";

/** Lazily loaded half of FlyStage: the only module of the home that pulls three.js. */

export type FlyScreen = { src: string; accent: string; extras: string[] };

const BG = "#080d18";
const SCREEN: [number, number] = [4.8, 3];
const FOV = 50;
/* One screen per project, along a gently curving corridor. */
const CENTERS = [
  new THREE.Vector3(0, 0, -10),
  new THREE.Vector3(3, 0.5, -24),
  new THREE.Vector3(-2.5, -0.3, -38),
];
/* Two smaller real screens per project, below the main one, a little behind it
   and turned inwards: the camera stop frames the whole cluster. */
const EXTRA_SCALE = 0.44;
const EXTRAS = [
  { offset: new THREE.Vector3(-1.34, -2.5, -0.5), turn: 0.2 },
  { offset: new THREE.Vector3(1.34, -2.5, -0.5), turn: -0.2 },
];
/* cluster height (main top to extras bottom) and the y of its middle, relative to CENTERS */
const CLUSTER = { height: 4.9, middle: -0.8 };
const END = new THREE.Vector3(0, 0, -72);
/* Stops in the page: intro, three projects, about, contact (see FlythroughPage). */
const STOPS = 5;
/* Rule: a screen never shows over readable text. Where its projected rectangle
   touches a text block, it drops to this opacity, behind the text. */
export const OCCLUDED_OPACITY = 0.1;
const TEXT_SELECTOR = "[data-fly-text], .site-header";
type Box = { left: number; top: number; right: number; bottom: number };
declare global {
  // read by tests/compatibility.browser.mjs to check the rule at many scroll positions
  interface Window {
    __flyPanels?: { rect: Box; opacity: number }[];
  }
}

const overlaps = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** Text blocks currently on screen, in viewport pixels. */
function textBoxes(width: number, height: number): Box[] {
  return [...document.querySelectorAll<HTMLElement>(TEXT_SELECTOR)]
    .map((element) => element.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < height && r.right > 0 && r.left < width);
}

/**
 * Camera keyframes, two per stop, so CatmullRom's uniform parameter lines up
 * with the stops: intro, approach, then per project focus → through the screen,
 * then about and contact in front of the end ring.
 */
function keyframes(aspect: number) {
  const wide = aspect >= 1;
  const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  // wide: the screenshot takes about half the width, right of the text card;
  // narrow: it fills the width (with a margin), the extras below it, above the card
  const share = wide ? 0.48 : 0.87;
  // wide: also keep the whole cluster within about 78% of the height, below the header
  const distance = Math.max(SCREEN[0] / share / aspect, wide ? CLUSTER.height / 0.78 : 0) / (2 * half);
  const shift = wide
    ? // cluster centred a little below the middle (5% of the height), clear of the header
      new THREE.Vector3(-0.22 * 2 * distance * half * aspect, CLUSTER.middle + 0.05 * 2 * distance * half, 0)
    : // phone: the cluster sits in the middle, between the header and the card below
      new THREE.Vector3(0, CLUSTER.middle, 0);
  const pos: THREE.Vector3[] = [new THREE.Vector3(0, 1.4, 9), new THREE.Vector3(0, 0.8, 3)];
  // intro: aim left of the first screen (wide) so it sits right of the hero text,
  // or above it (narrow) so it sits below the text
  const look: THREE.Vector3[] = [
    CENTERS[0].clone().add(wide ? new THREE.Vector3(-4.5, 0, 0) : new THREE.Vector3(0, 6.5, 0)),
    CENTERS[0].clone().add(shift),
  ];
  CENTERS.forEach((center, index) => {
    pos.push(center.clone().add(shift).add(new THREE.Vector3(0, 0, distance)));
    look.push(center.clone().add(shift));
    pos.push(center.clone().add(new THREE.Vector3(0, 0, -1.2)));
    look.push((CENTERS[index + 1] ?? END).clone());
  });
  pos.push(new THREE.Vector3(0, 0.6, -52), new THREE.Vector3(0, 0.4, -58), new THREE.Vector3(0, 0.3, -63));
  look.push(END.clone(), END.clone(), END.clone());
  return [new THREE.CatmullRomCurve3(pos), new THREE.CatmullRomCurve3(look)];
}

function Rig() {
  const { camera, size, invalidate } = useThree();
  const [path, target] = useMemo(() => keyframes(size.width / size.height), [size.width, size.height]);
  const stops = useRef<number[]>([]);
  const goal = useRef(0);
  const current = useRef<number | null>(null);

  useEffect(() => {
    const measure = () => {
      const viewport = window.innerHeight;
      const maxScroll = document.documentElement.scrollHeight - viewport;
      // phones (same breakpoint as flythrough.css): focus on the empty top padding, where only the screenshot shows
      const phone = window.innerWidth <= 900;
      stops.current = [...document.querySelectorAll<HTMLElement>("[data-fly-stop]")].map((section) => {
        const box = section.getBoundingClientRect();
        const padding = parseFloat(getComputedStyle(section).paddingTop);
        const focus = phone && padding > viewport / 3 ? padding : box.height;
        return stopScroll(box.top + window.scrollY, focus, viewport, maxScroll);
      });
      read();
    };
    const read = () => {
      goal.current = Math.min(scrollToStop(window.scrollY, stops.current), STOPS);
      invalidate();
    };
    const layout = new ResizeObserver(measure);
    layout.observe(document.body);
    window.addEventListener("scroll", read, { passive: true });
    measure();
    return () => {
      layout.disconnect();
      window.removeEventListener("scroll", read);
    };
  }, [invalidate]);

  useFrame((_, delta) => {
    const now = current.current ?? goal.current;
    const next = now + (goal.current - now) * (1 - Math.exp(-Math.min(delta, 0.1) * 5));
    current.current = Math.abs(goal.current - next) < 1e-4 ? goal.current : next;
    const t = current.current / STOPS;
    camera.position.copy(path.getPoint(t));
    camera.lookAt(target.getPoint(t));
    if (current.current !== goal.current) invalidate();
  });

  return null;
}

const corner = new THREE.Vector3();

/** The framed screen's rectangle in viewport pixels (any position, turn and scale);
    the whole viewport once a corner is at or behind the camera. */
function projectedBox(screen: THREE.Object3D, camera: THREE.Camera, width: number, height: number): Box {
  const box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  screen.updateWorldMatrix(true, false);
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    corner.set((x * (SCREEN[0] + 0.12)) / 2, (y * (SCREEN[1] + 0.12)) / 2, 0).applyMatrix4(screen.matrixWorld);
    if (corner.clone().applyMatrix4(camera.matrixWorldInverse).z > -0.1) return { left: 0, top: 0, right: width, bottom: height };
    corner.project(camera);
    box.left = Math.min(box.left, ((corner.x + 1) / 2) * width);
    box.right = Math.max(box.right, ((corner.x + 1) / 2) * width);
    box.top = Math.min(box.top, ((1 - corner.y) / 2) * height);
    box.bottom = Math.max(box.bottom, ((1 - corner.y) / 2) * height);
  }
  return box;
}

type ScreenProps = { src: string; accent: string; position: THREE.Vector3; turn?: number; scale?: number; index: number };

function Screen({ src, accent, position, turn = 0, scale = 1, index }: ScreenProps) {
  const texture = useLoader(THREE.TextureLoader, src);
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.MeshBasicMaterial>(null);
  const frame = useRef<THREE.MeshBasicMaterial>(null);
  const visibility = useRef(1);
  const invalidate = useThree((state) => state.invalidate);
  // demand frameloop: draw once the screenshot has arrived
  useEffect(() => invalidate(), [texture, invalidate]);
  useFrame(({ camera, size }, delta) => {
    camera.updateMatrixWorld();
    // fade the screen out as the camera passes through it, so "entering" never shows a clipped plane
    const gap = camera.position.z - position.z;
    const passing = THREE.MathUtils.clamp((gap - 0.35) / 1.4, 0, 1);
    if (!group.current) return;
    const rect = projectedBox(group.current, camera, size.width, size.height);
    const behindText = passing > 0 && textBoxes(size.width, size.height).some((text) => overlaps(rect, text));
    const goal = behindText ? OCCLUDED_OPACITY : 1;
    // fade quickly towards the goal, but never sit above it while text is covered
    const next = visibility.current + (goal - visibility.current) * (1 - Math.exp(-Math.min(delta, 0.1) * 12));
    visibility.current = behindText ? Math.min(next, goal) : Math.abs(goal - next) < 0.01 ? goal : next;
    if (visibility.current !== goal) invalidate();
    const opacity = passing * visibility.current;
    if (material.current) material.current.opacity = opacity;
    if (frame.current) frame.current.opacity = opacity * 0.9;
    (window.__flyPanels ??= [])[index] = { rect, opacity };
  });

  return (
    <group ref={group} position={position} rotation-y={turn} scale={scale}>
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[SCREEN[0] + 0.12, SCREEN[1] + 0.12]} />
        <meshBasicMaterial ref={frame} color={accent} transparent />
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

function Stars() {
  const geometry = useMemo(() => {
    const points = new Float32Array(900 * 3);
    let seed = 7;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < points.length; i += 3) {
      points[i] = (random() - 0.5) * 60;
      points[i + 1] = (random() - 0.3) * 30;
      points[i + 2] = 14 - random() * 100;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(points, 3));
    return g;
  }, []);
  return (
    <points geometry={geometry}>
      <pointsMaterial color="#9aaac3" size={0.06} sizeAttenuation transparent opacity={0.8} />
    </points>
  );
}

export function FlyScene({ screens, onError }: { screens: FlyScreen[]; onError: () => void }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="demand"
      camera={{ fov: FOV, near: 0.1, far: 140, position: [0, 1.4, 9] }}
      // phones: no antialiasing, the DPR cap already keeps edges clean (docs/riferimenti-3d.md, consiglio 1)
      gl={{ antialias: window.innerWidth >= 768, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", onError, { once: true });
      }}
    >
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 12, 48]} />
      <Rig />
      <Stars />
      <gridHelper args={[220, 110, "#1f3152", "#111c31"]} position={[0, -3, -30]} />
      {screens.slice(0, CENTERS.length).flatMap((screen, project) => [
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
      ])}
      <mesh position={END}>
        <ringGeometry args={[2.3, 2.42, 96]} />
        <meshBasicMaterial color="#f0a868" />
      </mesh>
    </Canvas>
  );
}
