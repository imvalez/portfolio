import assert from "node:assert/strict";
import test from "node:test";
import { countClick, countFrame, hasFigure, typeKey } from "../components/experience/micro-logic.ts";

test("il conteggio finisce sul testo originale e non cambia lunghezza", () => {
  const text = "1080 ore, 720 di tirocinio, voto 107/110, 465 DOI";
  assert.equal(countFrame(text, 1), text);
  for (const progress of [0, 0.3, 0.7]) assert.equal(countFrame(text, progress).length, text.length);
  assert.equal(countFrame("720 ore", 0), "  0 ore");
  assert.ok(!hasFigure("2023–2026, 14650, 3 anni"));
});

const type = (keys) => keys.reduce((state, key) => (state.found ? state : typeKey(state.buffer, key)), { buffer: "", found: false }).found;

test("la sorpresa riconosce ciao e hello, non il resto", () => {
  assert.ok(type([..."ciao"]));
  assert.ok(type([..."xxHELLO"]));
  assert.ok(!type([..."cia", "Tab", "o"]));
  assert.ok(!type([..."helo ciro"]));
});

test("cinque clic rapidi, non cinque clic qualsiasi", () => {
  const run = (stamps) => stamps.reduce((state, now) => countClick(state.times, now), { times: [], found: false }).found;
  assert.ok(run([0, 200, 400, 600, 800]));
  assert.ok(!run([0, 200, 400, 600]));
  assert.ok(!run([0, 900, 1800, 2700, 3600]));
});
