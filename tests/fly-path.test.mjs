import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../lib/fly-path.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { scrollToStop, stopScroll } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`
);

test("lo scorrimento si traduce nelle fermate della videocamera", () => {
  const stops = [0, 1000, 3000];
  assert.equal(scrollToStop(-50, stops), 0);
  assert.equal(scrollToStop(0, stops), 0);
  assert.equal(scrollToStop(500, stops), 0.5);
  assert.equal(scrollToStop(1000, stops), 1);
  assert.equal(scrollToStop(2000, stops), 1.5);
  assert.equal(scrollToStop(9000, stops), 2);
  assert.equal(scrollToStop(1500, [0, 1000, 1000, 2000]), 2.5, "fermate coincidenti non dividono per zero");
});

test("una sezione è a fuoco a metà della sua corsa, senza uscire dalla pagina", () => {
  assert.equal(stopScroll(2000, 1900, 1000, 10000), 2450);
  assert.equal(stopScroll(0, 800, 1000, 10000), 0);
  assert.equal(stopScroll(9500, 1900, 1000, 9800), 9800);
});
