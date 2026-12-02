import assert from "node:assert/strict";
import { after, test } from "node:test";

const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ headless: true });
const base = process.env.PORTFOLIO_BASE_URL || "http://127.0.0.1:3001";
after(() => browser.close());

// Native hash navigation can still be scrolling after the load event.
async function settleNavigation(page) {
  await page.evaluate(() => document.fonts.ready);
  let previous;
  let stable = 0;
  const deadline = Date.now() + 6000;
  // Poll from Node: disabled page scripts cannot schedule waitForFunction timers.
  while (Date.now() < deadline) {
    const current = await page.evaluate(() => scrollY);
    stable = previous !== undefined && Math.abs(previous - current) < 0.5 ? stable + 1 : 0;
    if (stable >= 4) return;
    previous = current;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("La navigazione alla sezione non si stabilizza");
}

test("in Safari (WebKit) il CSS si carica anche dal server locale in http", async () => {
  const safari = await webkit.launch();
  try {
    const page = await safari.newPage();
    const failed = [];
    page.on("requestfailed", (request) => failed.push(request.url()));
    await page.goto(`${base}/`);
    assert.deepEqual(failed, [], "Richieste fallite: la CSP le porta su https");
    assert.equal(await page.evaluate(() => getComputedStyle(document.body).margin), "0px", "CSS non applicato");
  } finally {
    await safari.close();
  }
});

test("nessuna pagina pubblica mostra il numero di telefono", async () => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    for (const path of ["/", "/it", "/resume", "/it/resume", "/privacy", "/it/privacy"]) {
      await page.goto(`${base}${path}`);
      const html = await page.content();
      assert.doesNotMatch(html, /389|tel:|wa\.me/, path);
    }
    const old = await page.request.get(`${base}/cv/valerio-bottari-cv.pdf`);
    assert.equal(old.status(), 404, "il vecchio CV con il telefono è ancora pubblico");
  } finally {
    await page.close();
  }
});

test("il CV in PDF si scarica nella lingua della pagina", async () => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    for (const [path, lang, count] of [["/", "en", 2], ["/it", "it", 2], ["/resume", "en", 1], ["/it/resume", "it", 1]]) {
      await page.goto(`${base}${path}`);
      const hrefs = await page.locator("a[download]").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
      assert.deepEqual(hrefs, Array(count).fill(`/cv/valerio-bottari-cv-${lang}.pdf`), path);
      assert.equal((await page.request.get(`${base}${hrefs[0]}`)).status(), 200, path);
    }
  } finally {
    await page.close();
  }
});

test("i collegamenti di sezione della home raggiungono i contenuti anche senza JavaScript", async () => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 1440, height: 1000 } });
  try {
    for (const [hash, section] of [
      ["pdm", "#pdm"],
      ["matchpro", "#matchpro"],
      ["coach", "#coach"],
      ["contact-now", ".fly-contact"],
    ]) {
      await page.goto(`${base}/#${hash}`);
      await settleNavigation(page);
      const rect = await page.locator(section).evaluate((node) => {
        const { top, bottom } = node.getBoundingClientRect();
        // the last section cannot reach the top: the page ends first
        const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
        return { top, bottom, atEnd };
      });
      assert.ok((rect.top < 250 || rect.atEnd) && rect.bottom > 100, `#${hash} non raggiunge la sezione: ${rect.top}`);
    }
  } finally {
    await page.close();
  }
});

test("la home 3D monta la scena, e con movimento ridotto resta la pagina semplice", async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await page.goto(`${base}/`);
    const webgl = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl2"));
    if (webgl) {
      await page.locator('html[data-fly="3d"] .fly-stage canvas').waitFor({ timeout: 10000 });
      await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight / 2, behavior: "instant" }));
      await page.waitForTimeout(400);
      assert.equal(await page.locator(".fly-figure").first().isVisible(), false, "Con il 3D le figure HTML sono nascoste");
    }
    assert.equal(await page.locator("h1").textContent(), "Valerio BottariJunior Full-stack Developer.");
    assert.equal(await page.locator(".fly").getAttribute("lang"), "en");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${base}/it`);
    await page.waitForTimeout(400);
    assert.equal(await page.locator(".fly-stage").count(), 0, "Con movimento ridotto nessun canvas");
    assert.equal(await page.locator("html").getAttribute("data-fly"), null);
    assert.equal(await page.locator(".fly-figure").first().isVisible(), true, "Senza 3D restano gli screenshot");
    assert.equal(await page.locator(".fly").getAttribute("lang"), "it");
    assert.match(await page.locator("#pdm h2").textContent(), /gestionale/);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test("in nessun punto dello scorrimento uno schermo 3D copre un testo leggibile", async () => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport, isMobile: viewport.width < 500, hasTouch: viewport.width < 500 });
    try {
      await page.goto(`${base}/`);
      const webgl = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl2"));
      if (!webgl) continue;
      await page.locator('html[data-fly="3d"] .fly-stage canvas').waitFor({ timeout: 10000 });
      await page.waitForFunction(() => (window.__flyPanels ?? []).filter(Boolean).length === 9, null, { timeout: 10000 });
      const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      for (let i = 0; i < 10; i++) {
        const top = Math.round((max * i) / 9);
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
        await page.waitForTimeout(1500); // camera damping and the fade settle
        const problems = await page.evaluate(() => {
          const texts = [...document.querySelectorAll("[data-fly-text], .site-header")]
            .map((element) => element.getBoundingClientRect())
            .filter((r) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight);
          const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          return window.__flyPanels
            .map((panel, index) => ({ index, ...panel }))
            .filter((panel) => panel.opacity > 0.15 && texts.some((text) => overlaps(panel.rect, text)))
            .map((panel) => `schermo ${panel.index} opacità ${panel.opacity.toFixed(2)}`);
        });
        assert.deepEqual(problems, [], `${viewport.width}px, scroll ${top}: ${problems.join(", ")}`);
      }
    } finally {
      await page.close();
    }
  }
});
