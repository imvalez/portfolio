import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const css = read("styles/portfolio.css");
const table = (block) => Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
const screen = table(css.match(/:root \{[^}]*\}/)[0]);
const paper = { ...screen, ...table(css.slice(css.indexOf("@media print")).match(/:root \{[^}]*\}/)[0]) };

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (color) =>
  color
    .map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const tints = Object.keys(screen).filter((name) => name.startsWith("tint-"));
const texts = ["ink", "muted", "quiet", "structure", "accent", "accent-hover"];
const grounds = ["bg", "surface-1", "surface-2"];

/* Cards over the 3D scene, worst case: a white screen behind the translucent fill. */
const share = Math.min(...[...(read("styles/flythrough.css") + read("styles/closing.css")).matchAll(/var\(--bg\) (\d+)%/g)].map((m) => m[1] / 100));
const card = rgb(screen.bg).map((v) => v * share + 255 * (1 - share));

test("ogni coppia testo/fondo dei token arriva a 4,5:1", () => {
  const pairs = [...texts, ...tints].flatMap((fg) => grounds.map((bg) => [fg, bg]));
  pairs.push(["on-accent", "accent"], ["on-accent", "accent-hover"]);
  for (const [fg, bg] of pairs) assert.ok(ratio(rgb(screen[fg]), rgb(screen[bg])) >= 4.5, `${fg} su ${bg}`);
  for (const fg of [...texts, ...tints]) assert.ok(ratio(rgb(screen[fg]), card) >= 4.5, `${fg} sulla scheda sopra la scena`);
});

test("bordi dei controlli e anello del focus arrivano a 3:1", () => {
  for (const fg of ["line-control", "accent"])
    for (const bg of grounds) assert.ok(ratio(rgb(screen[fg]), rgb(screen[bg])) >= 3, `${fg} su ${bg}`);
});

test("in stampa i token restano leggibili sul bianco", () => {
  for (const fg of ["ink", "muted", "quiet", "structure", "accent", "accent-hover"])
    for (const bg of grounds) assert.ok(ratio(rgb(paper[fg]), rgb(paper[bg])) >= 4.5, `${fg} su ${bg}`);
  assert.ok(ratio(rgb(paper["on-accent"]), rgb(paper.accent)) >= 4.5);
});

test("nessun colore a mano fuori dalla tavola; il 3D e i metadati usano gli stessi valori", () => {
  for (const file of readdirSync(new URL("../styles/", import.meta.url))) {
    const rules = read(`styles/${file}`).replace(/:root \{[^}]*\}/g, "").replace(/(radial|linear)-gradient\([^;]*#000[^;]*;/g, "");
    assert.deepEqual(rules.match(/#[0-9a-f]{3,8}\b|rgba?\(/gi), null, file);
  }
  const ride = read("components/flythrough/fly-ride.ts");
  assert.ok(ride.includes(`BG = "${screen.bg}"`) && ride.includes(`ORANGE = "${screen.accent}"`));
  for (const file of ["app/layout.tsx", "app/manifest.ts", "components/social-card.tsx"]) assert.ok(read(file).includes(screen.bg), file);
  for (const name of tints) assert.ok(read("lib/content.ts").includes(screen[name]), name);
  for (const name of ["tint-pdm", "tint-matchpro", "tint-coach"]) assert.ok(read("lib/flythrough.ts").includes(screen[name]), name);
});
