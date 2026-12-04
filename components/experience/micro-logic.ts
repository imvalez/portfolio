/* Pure logic of micro.tsx, tested in tests/micro.test.mjs. */

/** The figures worth counting up: internship and course hours, checked DOIs, final grade. */
const FIGURES = /(?<![\d.,–-])(?:1080|720|465|107(?=\/110))(?![\d])/g;

export const hasFigure = (text: string) => text.search(FIGURES) >= 0;

/** The text at `progress` (0..1) of the count. Same length as the original: missing digits
    become figure spaces, which are as wide as a tabular digit, so nothing moves. */
export const countFrame = (text: string, progress: number) =>
  text.replace(FIGURES, (figure) => String(Math.round(Number(figure) * progress)).padStart(figure.length, " "));

const WORDS = ["ciao", "hello"];

/** Adds a typed key to the buffer; `found` when it ends with one of the secret words. */
export function typeKey(buffer: string, key: string) {
  const next = key.length === 1 ? (buffer + key.toLowerCase()).slice(-5) : "";
  const found = WORDS.some((word) => next.endsWith(word));
  return { buffer: found ? "" : next, found };
}

/** Adds a click time; `found` on the fifth click within two seconds. */
export function countClick(times: number[], now: number) {
  const recent = [...times.filter((time) => now - time < 2000), now];
  const found = recent.length >= 5;
  return { times: found ? [] : recent, found };
}
