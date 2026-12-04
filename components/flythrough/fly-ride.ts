import * as THREE from "three";
import { emitFly } from "@/lib/experience";

/* State of the ride shared by the pieces of the scene. The Rig writes it once per
   frame; the dust, the companion and the scenery read it. It stays out of React on
   purpose: nothing here may cause a render. */

export type Box = { left: number; top: number; right: number; bottom: number };
/** Where the companion stands at a stop: feet position, facing and size. */
export type Spot = { pos: THREE.Vector3; yaw: number; scale: number };

export const BG = "#080d18";
export const ORANGE = "#f0a868";
export const FOV = 50;
/** Tangent of half the vertical field of view: world height seen at distance d = 2 * d * HALF. */
export const HALF = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
/** The floor of the corridor: the grid, the companion's feet, the bottom of each cluster. */
export const FLOOR = -3.15;
/* Stops in the page: intro, three projects, about, contact (see FlythroughPage). */
export const STOPS = 5;
/* Rule: nothing 3D shows over readable text. Where a projected box touches a text
   block, the object drops to this opacity, behind the text. */
export const OCCLUDED_OPACITY = 0.1;

export const ride = {
  /** damped position along the ride, 0 (intro) to STOPS (contact) */
  stop: 0,
  /** stops per second, signed */
  speed: 0,
  /** 0..1, peaks half way between two stops, where the camera goes through a screen */
  pulse: 0,
  /** first frame with every asset drawn */
  ready: false,
  /** mouse in normalised device coordinates; x = 9 when there is none (touch, pointer outside) */
  pointer: new THREE.Vector2(9, 9),
  /** the last touch (or pen), same coordinates, and when it happened (performance.now()): only the companion's eyes follow it */
  touch: { point: new THREE.Vector2(), at: -Infinity },
  accent: new THREE.Color(ORANGE),
  /** text blocks on screen at the last measure (scroll, resize, timer), in viewport pixels */
  texts: [] as Box[],
  spots: [] as Spot[],
  /** the stop where he waves on arrival, besides the last one */
  greet: 0,
  /** the end ring, placed behind the companion in the contact slot */
  ring: { pos: new THREE.Vector3(0, 0, -72), radius: 2.3 },
  /** loaded pieces mounted so far (screens and models) */
  mounted: 0,
  /** a click in the open (fly-play): where, in the pointer's coordinates, and seconds since; the dust opens around it */
  ripple: { point: new THREE.Vector2(), age: 9 },
  /** seconds since the visitor reached the end with every firefly; Infinity before */
  party: Infinity,
};

export const overlaps = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/* Every loader of the scene reports here. The total is known up front (nine screens,
   three models), so the share never jumps back when a late request starts. */
const ASSETS = 12;
export const manager = new THREE.LoadingManager();
manager.onProgress = (_url, loaded, total) => emitFly("fly:progress", { loaded: Math.min(loaded / Math.max(total, ASSETS), 1) });
export const withManager = (loader: THREE.Loader) => {
  loader.manager = manager;
};

const corner = new THREE.Vector3();
const seen = new THREE.Vector3();

/** Viewport rectangle of an object's local box (any position, turn and scale);
    the whole viewport once a corner is at or behind the camera. */
export function projectedBox(object: THREE.Object3D, box: THREE.Box3, camera: THREE.Camera, width: number, height: number): Box {
  const rect = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  object.updateWorldMatrix(true, false);
  for (let i = 0; i < 8; i++) {
    corner
      .set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)
      .applyMatrix4(object.matrixWorld);
    if (seen.copy(corner).applyMatrix4(camera.matrixWorldInverse).z > -0.1) return { left: 0, top: 0, right: width, bottom: height };
    corner.project(camera);
    rect.left = Math.min(rect.left, ((corner.x + 1) / 2) * width);
    rect.right = Math.max(rect.right, ((corner.x + 1) / 2) * width);
    rect.top = Math.min(rect.top, ((1 - corner.y) / 2) * height);
    rect.bottom = Math.max(rect.bottom, ((1 - corner.y) / 2) * height);
  }
  return rect;
}

/** One step of the text rule: drop at once behind text, come back quickly but smoothly. */
export function fadeStep(now: number, covered: boolean, delta: number) {
  if (covered) return OCCLUDED_OPACITY;
  const next = now + (1 - now) * (1 - Math.exp(-Math.min(delta, 0.1) * 12));
  return next > 0.99 ? 1 : next;
}
