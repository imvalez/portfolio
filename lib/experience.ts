/* v4 contract between the 3D scene, the loader, the sounds and the page.
   Events travel as CustomEvents on `document`; sticky state lives on <html> as data attributes:
   data-fly="3d" (3D on), data-fly-quality="high" | "low", data-fly-ready (loader may leave). */

/** Parts of the opening, about their weight in the download (one file of the scene = 1).
    The total is known up front, so the share never jumps back when a late request starts. */
export const OPENING = { page: 2, code: 3, files: 12, frame: 1 };
export const openingShare = (done: number) => done / (OPENING.page + OPENING.code + OPENING.files + OPENING.frame);

export type FlyEvents = {
  /** share of the opening already done, 0..1 (OPENING) */
  "fly:progress": { loaded: number };
  /** first frame drawn with every asset, or 3D given up (no WebGL, reduced motion, error) */
  "fly:ready": null;
  /** the camera stop nearest to the scroll changed: 0 intro, 1-3 projects, 4 about, 5 contact */
  "fly:stop": { index: number };
};

export function emitFly<K extends keyof FlyEvents>(name: K, detail: FlyEvents[K]) {
  // sticky: a listener that mounts after the event still finds the page ready
  if (name === "fly:ready") document.documentElement.dataset.flyReady = "";
  document.dispatchEvent(new CustomEvent(name, { detail }));
}

/** Subscribes and returns the unsubscribe function (fits a useEffect cleanup). */
export function onFly<K extends keyof FlyEvents>(name: K, handler: (detail: FlyEvents[K]) => void) {
  const listener = (event: Event) => handler((event as CustomEvent<FlyEvents[K]>).detail);
  document.addEventListener(name, listener);
  return () => document.removeEventListener(name, listener);
}

export const flyIsReady = () => "flyReady" in document.documentElement.dataset;

/** The scene tells the custom cursor what is under the pointer: a 3D object that can be
    dragged ("grab"), one being dragged ("grabbing"), one that reacts to a click ("poke").
    Sticky on <html> as data-fly-hover; absent when the pointer is over nothing special. */
export function setFlyHover(state: "grab" | "grabbing" | "poke" | null) {
  const data = document.documentElement.dataset;
  if (state) data.flyHover = state;
  else delete data.flyHover;
}
