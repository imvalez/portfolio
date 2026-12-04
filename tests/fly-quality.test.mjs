import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

const compiled = ts.transpileModule(readFileSync(new URL("../lib/fly-quality.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { flyQuality, flyTooSlow } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("solo i dispositivi chiaramente deboli partono con la versione leggera", () => {
  const desktop = { memory: 8, cores: 8, coarse: false, width: 1440 };
  assert.equal(flyQuality(desktop), "high");
  assert.equal(flyQuality({ ...desktop, memory: 2 }), "low", "poca memoria");
  assert.equal(flyQuality({ ...desktop, cores: 2 }), "low", "pochi core");
  assert.equal(flyQuality({ coarse: true, width: 360 }), "low", "telefono piccolo");
  // iPhone recente: Safari non dichiara la memoria
  assert.equal(flyQuality({ cores: 4, coarse: true, width: 390 }), "high");
  assert.equal(flyQuality({ coarse: false, width: 320 }), "high", "finestra stretta su un computer");
});

test("sotto circa 40 fotogrammi al secondo la scena si alleggerisce", () => {
  assert.equal(flyTooSlow(90, 3), true);
  assert.equal(flyTooSlow(120, 3), false);
  assert.equal(flyTooSlow(180, 3), false);
  assert.equal(flyTooSlow(0, 0), false, "nessuna misura, nessun declassamento");
});
