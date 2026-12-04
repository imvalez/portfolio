import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync, statSync } from "node:fs";
import ts from "typescript";

const compiled = ts.transpileModule(readFileSync(new URL("../lib/sound.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
let copies = 0;
// every import is a fresh module: a new page load
const load = () => import(`data:text/javascript;base64,${Buffer.from(`${compiled}\n//${copies++}`).toString("base64")}`);
const sound = await load();

const storage = () => {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)) };
};
// any method or property of the Web Audio graph
const node = () => new Proxy(function () {}, { get: (_, key) => (key === "then" ? undefined : key === "currentTime" ? 0 : node()), apply: () => node(), set: () => true });
let created = 0;
let fetched = 0;
globalThis.AudioContext = class {
  constructor() {
    created++;
    return node();
  }
};
globalThis.fetch = async () => (fetched++, { ok: false });
globalThis.sessionStorage = storage();
globalThis.localStorage = storage();

test("sounds start off and no AudioContext exists before they are turned on", () => {
  sound.playSound("tap");
  assert.equal(sound.isSoundOn(), false);
  assert.equal(created, 0);
  assert.equal(fetched, 0);
  sound.setSound(true);
  sound.setSound(false);
  sound.setSound(true);
  assert.equal(created, 1);
  sound.setSound(false);
  sound.playSound("chime");
  assert.equal(fetched, 1); // the background file, once
});

test("on/off lasts for the visit, the volume between visits", async () => {
  sound.setSound(true);
  sound.setVolume(2);
  const reload = await load();
  assert.equal(reload.isSoundOn(), true);
  assert.equal(reload.getVolume(), 2);
  assert.equal(created, 1); // still nothing until a gesture
  globalThis.sessionStorage = storage(); // a new visit
  const visit = await load();
  assert.equal(visit.isSoundOn(), false);
  assert.equal(visit.getVolume(), 2);
});

test("a new visit starts at low volume", async () => {
  globalThis.localStorage = storage();
  assert.equal((await load()).getVolume(), 0);
});

test("audio files stay small and are documented", () => {
  const dir = new URL("../public/audio/", import.meta.url);
  const readme = readFileSync(new URL("README.md", dir), "utf8");
  const files = readdirSync(dir).filter((file) => file !== "README.md");
  const sizes = files.map((file) => statSync(new URL(file, dir)).size);
  files.forEach((file) => assert.ok(readme.includes(file), file));
  assert.ok(statSync(new URL("ambient.m4a", dir)).size < 600_000);
  assert.ok(sizes.reduce((sum, size) => sum + size, 0) < 1_000_000);
});
