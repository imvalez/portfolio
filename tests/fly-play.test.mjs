import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

const compiled = ts.transpileModule(readFileSync(new URL("../components/flythrough/fly-play-state.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { FIELD, FIREFLIES, ballStep, catchFirefly, caughtCount, cheer, hopHeight, play, poke, readCaught, spinAngle } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`
);

/** Throws the ball and lets it go until it rests: the events on the way and where it ends. */
function fly(ball) {
  const events = [];
  for (let step = 0; step < 3000; step++) {
    const event = ballStep(ball, 1 / 60);
    assert.ok(ball.up >= 0, "mai sotto il pavimento");
    assert.ok(ball.along <= FIELD.far && ball.along >= FIELD.back, "mai fuori dal campo");
    if (event === "rest") return events;
    if (event) events.push(event);
  }
  assert.fail("la palla non si ferma mai");
}
const thrown = (vx, vy, up = 0.5) => ({ mode: "free", along: 0, up, side: 0, vx, vy, scored: false });

test("le lucciole si contano una volta sola e il conto salvato si rilegge solo se è valido", () => {
  assert.equal(caughtCount(0), 0);
  assert.equal(caughtCount(0b101), 2);
  assert.equal(caughtCount((1 << FIREFLIES) - 1), FIREFLIES);
  assert.equal(catchFirefly(3), true);
  assert.equal(catchFirefly(3), false, "la stessa lucciola non conta due volte");
  assert.equal(catchFirefly(FIREFLIES), false, "fuori dalla dozzina");
  assert.equal(caughtCount(), 1);
  assert.equal(readCaught("5"), 5);
  for (const bad of [null, "", "abc", "-1", "1.5", String(1 << FIREFLIES)]) assert.equal(readCaught(bad), 0, String(bad));
});

test("la palla lanciata rimbalza, rallenta e si ferma dentro il campo", () => {
  const ball = thrown(4, 3);
  const events = fly(ball);
  assert.ok(events.includes("bounce"));
  assert.ok(!events.includes("goal"));
  assert.equal(ball.up, 0);
  assert.ok(ball.along > 0);
});

test("un tiro basso verso la porta è gol, una volta sola, e la palla resta in rete", () => {
  const ball = thrown(-6, 1);
  const events = fly(ball);
  assert.equal(events.filter((event) => event === "goal").length, 1);
  assert.ok(ball.along < FIELD.line && ball.along >= FIELD.back);
});

test("un tiro sopra la traversa torna indietro senza gol", () => {
  const ball = thrown(-9, 6, 1.2);
  const events = fly(ball);
  assert.ok(!events.includes("goal"));
  assert.ok(ball.along > FIELD.line);
});

test("una palla lasciata cadere da ferma non segna e resta dov'è", () => {
  const ball = thrown(0, 0, 2);
  assert.deepEqual(fly(ball).filter((event) => event === "goal"), []);
  assert.equal(ball.along, 0);
});

test("toccato, il personaggio salta, saluta e si gira a rotazione; quando esulta salta due volte", () => {
  poke();
  assert.ok(play.hop.left > 0);
  play.hop.left = play.hop.total / 2;
  assert.ok(hopHeight() > 0.3, "a metà del salto è in aria");
  play.hop.left = 0;
  assert.equal(hopHeight(), 0);
  poke();
  assert.equal(play.clip.name, "wave");
  poke();
  assert.ok(play.spin > 0);
  play.spin /= 2;
  assert.ok(Math.abs(spinAngle() - Math.PI) < 1e-9, "a metà giro guarda dall'altra parte");
  play.spin = 0;
  assert.equal(spinAngle(), 0);
  cheer();
  assert.equal(play.hop.hops, 2);
  play.hop.left = play.hop.total / 2;
  assert.ok(hopHeight() < 1e-9, "tra un salto e l'altro tocca terra");
});
