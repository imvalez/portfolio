import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

const file = new URL("../lib/content.ts", import.meta.url);
const compiled = ts
  .transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  })
  .outputText;
const content = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`
);

test("la selezione comprende cinque progetti distinti e tre lavori principali", () => {
  assert.equal(content.projects.length, 5);
  assert.equal(
    new Set(content.projects.map((project) => project.slug)).size,
    5,
  );
  assert.deepEqual(
    content.featuredProjects.map((project) => project.slug).sort(),
    ["fitness-intelligence", "hrm-gestionale", "matchpro"],
  );
  assert.deepEqual(
    content.projects
      .filter((project) => !project.featured)
      .map((project) => project.slug)
      .sort(),
    ["portfolio-tattoo", "sito-vivo"],
  );
});

test("le schede distinguono maturità, visibilità e integrazioni ancora previste", () => {
  for (const project of content.projects) {
    assert.ok(
      ["in-development", "prototype", "completed"].includes(project.status),
    );
    assert.ok(["public-demo", "private"].includes(project.visibility));
    if (project.visibility === "private")
      assert.ok(!project.links.some((link) => link.href));
  }
  const coach = content.projects.find((project) => project.slug === "fitness-intelligence");
  assert.match(coach.currentState, /dati di prova inventati/);
  assert.ok(!coach.links.some((link) => link.href), "nessun link al repository del coach");
  assert.ok(
    content.projects.find((project) => project.slug === "matchpro").stack.includes("Supabase"),
  );
  const pdm = content.projects.find(
    (project) => project.slug === "hrm-gestionale",
  );
  assert.match(pdm.contribution, /requisiti|usabilità/);
  assert.match(pdm.currentState, /dimostrativi|di prova/);
  assert.match(
    content.projects.find((project) => project.slug === "matchpro").summary,
    /calcetto/,
  );
});

test("il percorso comprende tutte le esperienze senza una specializzazione data inventata", () => {
  const text = JSON.stringify([
    content.profile,
    content.story,
    content.resumeExperiences,
    content.resumeEducation,
  ]);
  for (const value of ["PDM", "Difesa", "Glovo", "Steve Jobs", "Einaudi"])
    assert.ok(text.includes(value), value);
  assert.doesNotMatch(text, /Junior Data Engineer|ETL\/ELT|Viale del Fante/);
  assert.ok(content.profile.email);
  // Valerio does not want his phone number public (1/12/2026)
  assert.doesNotMatch(JSON.stringify(content), /389|tel:|wa\.me/);
});
