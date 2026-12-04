import assert from "node:assert/strict";
import { after, test } from "node:test";

const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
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

// Share of light pixels in a screenshot: the page title is light text, the veil's sky is dark.
async function lightShare(instance, png) {
  const reader = await instance.newPage();
  try {
    return await reader.evaluate(async (data) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0);
      const { data: pixels } = context.getImageData(0, 0, canvas.width, canvas.height);
      let light = 0;
      for (let i = 0; i < pixels.length; i += 4) if (pixels[i] + pixels[i + 1] + pixels[i + 2] > 450) light += 1;
      return light / (pixels.length / 4);
    }, png.toString("base64"));
  } finally {
    await reader.close();
  }
}

for (const [name, engine] of [["Safari (WebKit)", webkit], ["Chromium", chromium]]) {
  test(`in ${name} il velo iniziale copre la pagina, torna a ogni ricarica e si salta con un gesto`, async () => {
    const instance = await engine.launch();
    try {
      const page = await instance.newPage({ viewport: { width: 1440, height: 900 } });
      const veil = page.locator(".fly-loader");
      // the left part of the title: the ring of the veil is at the centre of the screen
      const titleArea = async () => {
        const box = await page.locator(".fly-name").boundingBox();
        return { x: box.x, y: box.y, width: Math.min(box.width, 420), height: box.height };
      };
      await page.goto(`${base}/`, { waitUntil: "commit" });
      await veil.waitFor();
      // over a real network the HTML can arrive before the CSS: the title has no size yet
      await page.waitForFunction(() => getComputedStyle(document.body).margin === "0px");
      const covered = await page.screenshot({ clip: await titleArea() });
      assert.equal(await veil.evaluate((node) => node.className), "fly-loader", "Il velo deve essere ancora chiuso al momento della cattura");
      assert.ok((await lightShare(instance, covered)) < 0.02, "Il cielo del velo non è dipinto: dietro si legge il titolo della pagina");
      await veil.waitFor({ state: "detached", timeout: 15000 });
      assert.ok((await lightShare(instance, await page.screenshot({ clip: await titleArea() }))) > 0.05, "Finito il velo il titolo deve leggersi");

      await page.reload({ waitUntil: "commit" });
      await veil.waitFor();
      await page.locator(".fly-loader-skip").click();
      await veil.waitFor({ state: "detached", timeout: 6000 });

      // coming back to the home from another page of the site does not replay it
      await page.locator('.site-header a[href="/projects"]').first().click();
      await page.waitForURL("**/projects");
      await page.locator('.site-header a[href="/"]').first().click();
      await page.locator(".fly-name").waitFor();
      assert.equal(await veil.count(), 0, "Il velo non si ripete tornando alla home dal sito");

      const calm = await instance.newPage({ reducedMotion: "reduce" });
      await calm.goto(`${base}/`, { waitUntil: "commit" });
      await calm.locator(".fly-loader").waitFor({ state: "visible" });
      await calm.locator(".fly-loader").waitFor({ state: "detached", timeout: 15000 });
    } finally {
      await instance.close();
    }
  });
}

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
    assert.equal(await page.locator("html").getAttribute("data-fly-ready"), "", "Senza 3D la pagina è subito pronta (fly:ready)");
    assert.equal(await page.locator(".fly-figure").first().isVisible(), true, "Senza 3D restano gli screenshot");
    assert.equal(await page.locator(".fly").getAttribute("lang"), "it");
    assert.match(await page.locator("#pdm h2").textContent(), /gestionale/);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test("in nessun punto dello scorrimento uno schermo 3D, il personaggio o un oggetto dei giochi copre un testo leggibile", async () => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport, isMobile: viewport.width < 500, hasTouch: viewport.width < 500 });
    try {
      await page.goto(`${base}/`);
      const webgl = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl2"));
      if (!webgl) continue;
      await page.locator('html[data-fly="3d"] .fly-stage canvas').waitFor({ timeout: 10000 });
      await page.waitForFunction(() => (window.__flyPanels ?? []).filter(Boolean).length === 9 && window.__flyActor && window.__flyPlay && window.__flyProps?.ball, null, { timeout: 10000 });
      const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      for (let i = 0; i < 10; i++) {
        const top = Math.round((max * i) / 9);
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
        await page.waitForTimeout(1500); // camera damping and the fade settle
        const problems = await page.evaluate(() => {
          const texts = [...document.querySelectorAll("[data-fly-text], .site-header")]
            .map((element) => element.getBoundingClientRect())
            .filter((r) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight);
          const slot = document.querySelector("[data-fly-actor-slot]").getBoundingClientRect();
          const inSlot = slot.top < innerHeight;
          const header = document.querySelector(".site-header").getBoundingClientRect();
          const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          // a firefly counts when it can be caught (radius 0 otherwise): its centre is never on a text
          const lights = window.__flyPlay.fireflies;
          const fireflies = Array.from({ length: lights.length / 3 }, (_, i) => {
            const [x, y, radius] = lights.slice(i * 3, i * 3 + 3);
            return { name: `lucciola ${i}`, opacity: radius > 0 ? 1 : 0, rect: { left: x, right: x, top: y, bottom: y } };
          });
          return [
            ...window.__flyPanels.map((panel, index) => ({ name: `schermo ${index}`, ...panel })),
            { name: "personaggio", ...window.__flyActor },
            ...Object.entries(window.__flyProps).map(([name, prop]) => ({ name, ...prop })),
            ...fireflies,
          ]
            // in the contact slot he scrolls with the page and passes behind the opaque header, unfaded
            .filter((panel) => panel.opacity > 0.15 && texts.some((text) => overlaps(panel.rect, text) && !(panel.name === "personaggio" && text.top === header.top && text.height === header.height && inSlot)))
            .map((panel) => `${panel.name} opacità ${panel.opacity.toFixed(2)}`);
        });
        assert.deepEqual(problems, [], `${viewport.width}px, scroll ${top}: ${problems.join(", ")}`);
      }
    } finally {
      await page.close();
    }
  }
});

test("ogni pagina progetto ha titolo, progetto successivo, nessuno scorrimento orizzontale a 393 px; nell'elenco un solo Tab per scheda", async () => {
  const slugs = ["hrm-gestionale", "matchpro", "fitness-intelligence", "portfolio-tattoo", "sito-vivo"];
  const page = await browser.newPage({ viewport: { width: 393, height: 852 } });
  try {
    for (const prefix of ["", "/it"]) {
      for (const slug of slugs) {
        await page.goto(`${base}${prefix}/projects/${slug}`);
        assert.equal(await page.locator("h1").count(), 1, `${prefix}/${slug}: h1`);
        assert.equal(await page.locator("article h2 a.card-link").count(), 1, `${prefix}/${slug}: progetto successivo`);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${prefix}/${slug}: scorrimento orizzontale`);
      }
      await page.goto(`${base}${prefix}/projects`);
      assert.equal(await page.locator(".project-card").count(), 5);
      assert.equal(await page.locator(".project-card a[href]").count(), 5, `${prefix}/projects: un solo link per scheda`);
    }
  } finally {
    await page.close();
  }
});

test("la lingua è giusta già dal server e il cambio lingua non ricarica la pagina", async () => {
  for (const [path, lang] of [["/", "en"], ["/it", "it"], ["/projects/matchpro", "en"], ["/it/resume", "it"]]) {
    const html = await (await fetch(base + path)).text();
    assert.match(html, new RegExp(`<html lang="${lang}"`), path);
  }
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  await page.goto(`${base}/projects`);
  await page.evaluate(() => scrollTo({ top: 600, behavior: "instant" }));
  await page.evaluate(() => (window.sameDocument = true));
  // a real click would make Playwright scroll to the link first
  await page.locator('.header-nav a[hreflang="it"]').evaluate((link) => link.click());
  await page.waitForURL(`${base}/it/projects`);
  await page.locator('html[lang="it"]').waitFor();
  assert.equal(await page.evaluate(() => window.sameDocument), true, "La pagina si è ricaricata");
  assert.ok((await page.evaluate(() => scrollY)) > 300, "Il cambio lingua riporta in cima");
  assert.deepEqual(errors, []);
  await page.close();
});

for (const [name, engine, options] of [
  ["desktop (Chromium)", chromium, { viewport: { width: 1440, height: 900 } }],
  ["iPhone (WebKit)", webkit, devices["iPhone 15"]],
]) {
  test(`seguendo i link nessuna pagina si ricarica e nessuna richiesta _rsc fallisce: ${name}`, { timeout: 180000 }, async () => {
    const instance = await engine.launch();
    try {
      const page = await (await instance.newContext(options)).newPage();
      const problems = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("response", (response) => {
        if (!response.url().includes("_rsc=")) return;
        const type = response.headers()["content-type"];
        // An HTML answer is not an error for the browser, but Next reloads the whole page
        if (!response.ok() || !type?.startsWith("text/x-component")) problems.push(`${response.status()} ${type} ${response.url()}`);
      });
      const follow = async (href) => {
        // el.click(): the route is under test, not the position of each link
        await page.locator(`a[href="${href}"]`).first().evaluate((link) => link.click());
        await page.waitForURL(`${base}${href}`);
        await page.waitForTimeout(500); // prefetches of the new page
        assert.equal(await page.evaluate(() => window.sameDocument), true, `La pagina si è ricaricata andando a ${href}`);
      };
      await page.goto(`${base}/`, { waitUntil: "networkidle" });
      await page.evaluate(() => (window.sameDocument = true));
      for (const lang of ["", "/it"]) {
        if (lang) await follow("/it");
        await follow(`${lang}/projects`);
        const cards = await page.locator("a.card-link").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
        assert.ok(cards.length >= 5, "Schede dei progetti non trovate");
        for (const card of cards) {
          await follow(card);
          await follow(`${lang}/projects`);
        }
        for (const path of ["/resume", "/privacy", "/cookie-policy"]) await follow(lang + path);
        await follow(lang || "/");
      }
      await follow("/");
      assert.deepEqual(problems, []);
    } finally {
      await instance.close();
    }
  });
}
