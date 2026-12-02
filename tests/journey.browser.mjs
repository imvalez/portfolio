import assert from 'node:assert/strict';
const engines = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');

// Run explicitly with JOURNEY_BASE_URL and PLAYWRIGHT_MODULE when used elsewhere.
const browser = await engines[process.env.JOURNEY_BROWSER || 'chromium'].launch({ headless: true });
const base = process.env.JOURNEY_BASE_URL || 'http://127.0.0.1:3001';
const failures = [];
const contextOptions = { ignoreHTTPSErrors: process.env.JOURNEY_ALLOW_SELF_SIGNED === '1' };
async function settleScroll(page) {
  await page.evaluate(() => new Promise(resolve => {
    let previous = window.scrollY;
    let stable = 0;
    const tick = () => {
      stable = Math.abs(window.scrollY - previous) < 0.5 ? stable + 1 : 0;
      previous = window.scrollY;
      if (stable >= 12) resolve(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }));
}
try {
  for (const path of ['/resume']) {
    const page = await browser.newPage({ ...contextOptions, viewport: { width: 1440, height: 1000 } });
    page.on('pageerror', error => failures.push(error.message));
    await page.goto(base + path, { waitUntil: 'networkidle' });
    const journey = page.locator('.journey');
    await journey.waitFor({ timeout: 5000 });
    assert.equal(await journey.locator('.journey-chapter').count(), 6);
    for (const id of ['grafica', 'glovo', 'esercito', 'its', 'pdm', 'oggi']) {
      await journey.locator(`.journey-nav a[href$="-${id}"]`).click();
      await settleScroll(page);
      await page.waitForFunction(id => document.querySelector('.journey')?.getAttribute('data-active') === id, id);
      const chapter = journey.locator(`.journey-chapter[data-chapter="${id}"]`);
      await page.waitForFunction(id => document.querySelector(`.journey-chapter[data-chapter="${id}"]`).getBoundingClientRect().top < 300, id);
      const top = await chapter.evaluate(el => el.getBoundingClientRect().top);
      assert.ok(top >= 70 && top < 550, `chapter ${id} visible below header: ${top}`);
    }
    const stage = journey.locator('.journey-stage');
    const before = await journey.locator('.journey-camera').getAttribute('style');
    await stage.hover({ position: { x: 40, y: 80 } });
    await page.waitForTimeout(250);
    assert.notEqual(await journey.locator('.journey-camera').getAttribute('style'), before);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForTimeout(250);
    assert.equal(await journey.locator('.journey-camera').evaluate(el => getComputedStyle(el).transform), 'none');
    await journey.locator('.journey-nav a').first().click();
    await settleScroll(page);
    await page.waitForFunction(() => document.querySelector('.journey')?.getAttribute('data-active') === 'grafica');
    await page.screenshot({ path: `/tmp/portfolio-journey-${path === '/' ? 'home' : 'resume'}-desktop.png` });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.waitForTimeout(250);
    assert.notEqual(await journey.locator('.journey-camera').evaluate(el => getComputedStyle(el).transform), 'none');
    const scrollPose = await journey.locator('.journey-camera').getAttribute('style');
    await page.evaluate(() => window.scrollBy({ top: 80, behavior: 'instant' }));
    await settleScroll(page);
    assert.notEqual(await journey.locator('.journey-camera').getAttribute('style'), scrollPose);
    await journey.locator('.journey-nav a').last().focus();
    await page.keyboard.press('Enter');
    await settleScroll(page);
    assert.equal(await journey.getAttribute('data-active'), 'oggi');
    await page.close();
  }
  for (const [width, height] of [[360, 844], [390, 844], [768, 844], [720, 450], [844, 390]]) {
    const page = await browser.newPage({ ...contextOptions, viewport: { width, height } });
    await page.goto(base + '/resume', { waitUntil: 'networkidle' });
    if (height < 650) assert.notEqual(await page.locator('.journey-exhibit').evaluate(el => getComputedStyle(el).position), 'sticky', `short viewport must not trap navigation at ${width}x${height}`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow at ${width}`);
    await page.locator('.journey-nav a').last().click();
    await settleScroll(page);
    await page.waitForFunction(() => document.querySelector('.journey')?.getAttribute('data-active') === 'oggi');
    await page.screenshot({ path: `/tmp/portfolio-journey-${width}.png` });
    await page.close();
  }
  const page = await browser.newPage({ ...contextOptions, javaScriptEnabled: false });
  await page.goto(base + '/resume');
  assert.notEqual(await page.locator('.journey-exhibit').evaluate(el => getComputedStyle(el).position), 'sticky', 'no-JS exhibit should stay with its first chapter');
  assert.equal(await page.locator('.journey-chapter').count(), 6);
  assert.ok(await page.getByText('IIS Einaudi Pareto, Palermo', { exact: true }).isVisible());
  await page.locator('.journey-nav a').last().click();
  assert.ok(await page.locator('.journey-chapter').last().isVisible());
  assert.deepEqual(failures, []);
  console.log('Journey: desktop navigation, pointer, reduced motion, mobile, and no-JS checks passed.');
} finally {
  await browser.close();
}
