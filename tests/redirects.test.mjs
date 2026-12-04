import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = ts.transpileModule(
  readFileSync(new URL("../next.config.ts", import.meta.url), "utf8"),
  { compilerOptions: { module: ts.ModuleKind.ESNext } },
).outputText;
const { default: config } = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`
);

test("i vecchi link italiani raggiungono le pagine italiane", async () => {
  const rules = await config.redirects();
  const expected = new Map([
    ["/progetti", "/it/projects"],
    ["/progetti/pdm-system", "/it/projects/hrm-gestionale"],
    ["/progetti/:slug", "/it/projects/:slug"],
  ]);
  for (const [source, destination] of expected) {
    const rule = rules.find((item) => item.source === source);
    assert.ok(rule, `Redirect mancante per ${source}`);
    assert.equal(rule.destination, destination);
    assert.equal(rule.permanent, true);
  }
  assert.ok(
    rules.findIndex((rule) => rule.source === "/progetti/pdm-system") <
      rules.findIndex((rule) => rule.source === "/progetti/:slug"),
    "Lo slug PDM storico deve essere risolto prima della regola generica",
  );
});

test("il vecchio esercizio scolastico resta fuori dai casi studio", async () => {
  const rules = await config.redirects();
  const rule = rules.find((item) => item.source === "/projects/product-user-manager");
  assert.equal(rule?.destination, "/projects");
  assert.equal(rule?.permanent, true);
});

test("i vecchi slug sotto /it raggiungono le pagine italiane", async () => {
  const rules = await config.redirects();
  for (const [source, destination] of [
    ["/it/projects/product-user-manager", "/it/projects"],
    ["/it/projects/martina-cangemi", "/it/projects/portfolio-tattoo"],
  ]) {
    const rule = rules.find((item) => item.source === source);
    assert.equal(rule?.destination, destination);
    assert.equal(rule?.permanent, true);
  }
});

test("la home inglese è riscritta prima delle regole di Vercel sulle richieste del client", async () => {
  // afterFiles gives a 404 on /?_rsc, and only on Vercel: next start does not reproduce it
  const { beforeFiles } = await config.rewrites();
  assert.ok(beforeFiles.some((rule) => rule.source === "/" && rule.destination === "/en"));
});
