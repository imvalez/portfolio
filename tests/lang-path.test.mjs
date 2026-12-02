import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

const compiled = ts.transpileModule(readFileSync(new URL("../lib/lang-path.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { pageLang, otherLangPath } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("la lingua si legge dall'indirizzo e il cambio porta alla stessa pagina", () => {
  for (const [path, lang, other] of [
    ["/", "en", "/it"],
    ["/it", "it", "/"],
    ["/projects", "en", "/it/projects"],
    ["/it/projects/matchpro", "it", "/projects/matchpro"],
    ["/resume", "en", "/it/resume"],
    ["/privacy", "en", "/it/privacy"],
    ["/it/cookie-policy", "it", "/cookie-policy"],
    ["/items", "en", "/it/items"],
  ]) {
    assert.equal(pageLang(path), lang, path);
    assert.equal(otherLangPath(path), other, path);
  }
});
