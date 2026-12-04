import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const compile = (path) =>
  ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext },
  }).outputText;
const dataUrl = (source) =>
  `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const contentUrl = dataUrl(compile("../lib/content.ts"));
const code = compile("../lib/page-metadata.ts").replaceAll(
  '"@/lib/content"',
  JSON.stringify(contentUrl),
);
const { pageMetadata } = await import(dataUrl(code));

test("canonical e URL social identificano la stessa pagina", () => {
  for (const path of ["/projects", "/resume", "/projects/matchpro"]) {
    const metadata = pageMetadata({
      title: "Pagina",
      description: "Descrizione concreta.",
      path,
    });
    assert.equal(
      metadata.alternates.canonical,
      `https://valeriobottari.dev${path}`,
    );
    assert.equal(metadata.openGraph.url, metadata.alternates.canonical);
    assert.equal(metadata.openGraph.description, metadata.description);
    assert.equal(metadata.twitter.description, metadata.description);
    assert.equal(metadata.title, "Pagina");
    assert.equal(metadata.openGraph.title, "Pagina | Valerio Bottari");
    for (const image of [
      ...metadata.openGraph.images,
      ...metadata.twitter.images,
    ])
      assert.match(image.url, /^https:\/\/valeriobottari\.dev\//);
  }
});

test("una pagina con immagine propria la usa per Open Graph e Twitter", () => {
  const metadata = pageMetadata({
    title: "MatchPro",
    description: "Descrizione.",
    path: "/it/projects/matchpro",
    image: { path: "/og/it/matchpro", alt: "MatchPro" },
  });
  for (const image of [...metadata.openGraph.images, ...metadata.twitter.images])
    assert.equal(image.url, "https://valeriobottari.dev/og/it/matchpro");
});

test("le due home dichiarano URL, lingua e titolo della propria versione", async () => {
  const flythroughUrl = dataUrl(compile("../lib/flythrough.ts"));
  const i18nUrl = dataUrl(compile("../lib/i18n.ts").replaceAll(/"(@\/lib\/content|\.\/content)"/g, JSON.stringify(contentUrl)));
  const source = ts
    .transpileModule(readFileSync(new URL("../app/[lang]/page.tsx", import.meta.url), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.React },
    })
    .outputText.replace(/import .*(flythrough-page|json-ld)";/g, "")
    .replace('"@/lib/flythrough"', JSON.stringify(flythroughUrl))
    .replace('"@/lib/content"', JSON.stringify(contentUrl))
    .replace('"@/lib/i18n"', JSON.stringify(i18nUrl))
    .replace('"@/lib/page-metadata"', JSON.stringify(dataUrl(code)));
  const { generateMetadata } = await import(dataUrl(source));
  for (const [lang, url, locale] of [
    ["en", "https://valeriobottari.dev/", "en_GB"],
    ["it", "https://valeriobottari.dev/it", "it_IT"],
  ]) {
    const metadata = await generateMetadata({ params: Promise.resolve({ lang }) });
    assert.equal(metadata.openGraph.url, url);
    assert.equal(metadata.alternates.canonical, url);
    assert.equal(metadata.openGraph.locale, locale);
    assert.equal(metadata.openGraph.title, metadata.title.absolute);
    assert.equal(metadata.twitter.title, metadata.title.absolute);
    assert.equal(metadata.alternates.languages["x-default"], "/");
  }
});
