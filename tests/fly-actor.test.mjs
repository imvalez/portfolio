import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

const compiled = ts.transpileModule(readFileSync(new URL("../components/flythrough/fly-actor-moves.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { BALL_CYCLE, GAZE, ballAt, gazePitch, gazeYaw } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

const towards = (degrees) => [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)];

test("la testa segue il bersaglio entro i limiti del collo", () => {
  assert.equal(gazeYaw(...towards(0)), 0);
  assert.ok(Math.abs(gazeYaw(...towards(30)) - Math.PI / 6) < 1e-9, "davanti: guarda proprio lì");
  assert.ok(Math.abs(gazeYaw(...towards(-30)) + Math.PI / 6) < 1e-9);
  assert.equal(gazeYaw(...towards(100)), GAZE.yaw, "di lato: si ferma a 70°");
  assert.equal(gazeYaw(...towards(-130)), -GAZE.yaw, "dietro di lato: si guarda alle spalle fino al limite");
  assert.equal(gazePitch(0, 5, 1), GAZE.pitch);
  assert.equal(gazePitch(0, -5, 1), -GAZE.pitch);
  assert.ok(Math.abs(gazePitch(0, 1, -10) - Math.atan2(1, 10)) < 1e-9, "anche con il bersaglio alle spalle");
});

test("un bersaglio che gli passa dietro non fa scattare la testa da un lato all'altro", () => {
  assert.ok(Math.abs(gazeYaw(0, -1)) < 1e-9, "esattamente dietro: testa dritta");
  let previous = gazeYaw(...towards(-180));
  for (let degrees = -179; degrees <= 180; degrees++) {
    const now = gazeYaw(...towards(degrees));
    assert.ok(Math.abs(now) <= GAZE.yaw);
    assert.ok(Math.abs(now - previous) < 0.07, `scatto a ${degrees}°: ${previous} → ${now}`);
    previous = now;
  }
});

test("la palla calciata vola, rimbalza sempre più bassa, rotola via e torna per il calcio dopo", () => {
  const ball = { along: 0, up: 0 };
  assert.deepEqual({ ...ballAt(-1, ball) }, { along: 0, up: 0 }, "prima del calcio è ferma al piede");
  assert.deepEqual({ ...ballAt(0, ball) }, { along: 0, up: 0 });
  const peaks = [];
  let previous = { along: 0, up: 0 };
  let farthest = 0;
  let rising = false;
  for (let seconds = 0; seconds <= BALL_CYCLE + 0.001; seconds += 1 / 120) {
    const now = { ...ballAt(seconds, ball) };
    assert.ok(now.up >= -1e-9, `sotto il pavimento a ${seconds}`);
    assert.ok(Math.abs(now.along - previous.along) < 0.05 && Math.abs(now.up - previous.up) < 0.05, `salto a ${seconds}`);
    if (rising && now.up < previous.up) peaks.push(previous.up);
    rising = now.up > previous.up;
    farthest = Math.max(farthest, now.along);
    previous = now;
  }
  assert.equal(peaks.length, 3, "tre rimbalzi");
  assert.ok(peaks[0] > 0.8 && peaks[0] > peaks[1] && peaks[1] > peaks[2]);
  assert.ok(farthest > 3.5, "rotola via lontano");
  assert.ok(previous.along < 0.05 && previous.up === 0, "è tornata al piede");
  assert.deepEqual({ ...ballAt(BALL_CYCLE, ball) }, { along: 0, up: 0 });
});

test("su schermi stretti la strada della palla si accorcia, l'altezza no", () => {
  for (let seconds = 0; seconds < BALL_CYCLE; seconds += 0.1) {
    const full = { ...ballAt(seconds, { along: 0, up: 0 }) };
    const short = ballAt(seconds, { along: 0, up: 0 }, 0.5);
    assert.ok(Math.abs(short.along - full.along / 2) < 1e-9);
    assert.equal(short.up, full.up);
  }
});
