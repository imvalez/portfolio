/* Pure scroll maths of the 3D ride, kept free of three.js so tests can load it. */

/** Scroll position at which a section is "in focus": the middle of its scroll run, clamped to the page. */
export function stopScroll(top: number, height: number, viewport: number, maxScroll: number) {
  return Math.min(Math.max(top + (height - viewport) / 2, 0), maxScroll);
}

/** Maps a scroll position onto the ride: 0 at the first stop, 1 at the second, and so on. */
export function scrollToStop(scroll: number, stops: number[]) {
  if (stops.length < 2 || scroll <= stops[0]) return 0;
  for (let k = 0; k < stops.length - 1; k++) {
    const from = stops[k];
    const to = stops[k + 1];
    if (scroll < to) return to > from ? k + (scroll - from) / (to - from) : k + 1;
  }
  return stops.length - 1;
}
