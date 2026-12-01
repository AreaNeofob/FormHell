// Layout on a phone-sized screen: nothing may be wider than the viewport.
const { test, expect } = require('@playwright/test');
const { open, reach, selectTrack } = require('./helpers');
const REF = require('./references.json');

// Reduced motion: the "Disposition filed" stamp is briefly enlarged while it animates in.
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });

// Elements whose right edge sticks out past the viewport (excluding things that are allowed to clip).
function overflowing(page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    return [...document.querySelectorAll('body *')]
      .filter((e) => e.getClientRects().length && e.getBoundingClientRect().right > vw + 1)
      .map((e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : ''} (right edge ${Math.round(e.getBoundingClientRect().right)} > ${vw})`)
      .slice(0, 10);
  });
}

async function expectFitsScreen(page) {
  // Let short animations (stamps, fades) finish; the clock's long animations never do.
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter((a) => a.playState === 'running' && a.effect.getComputedTiming().endTime < 10000).map((a) => a.finished)));
  const scroll = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }));
  expect(await overflowing(page)).toEqual([]);
  expect(scroll.sw).toBeLessThanOrEqual(scroll.vw);
}

test.beforeEach(async ({ page }) => open(page));

test('opening screen fits a phone', async ({ page }) => {
  await expectFitsScreen(page);
});

for (const [track, ending] of [['standard', 'approved'], ['management', 'severance'], ['legal', 'executed'], ['intern', 'oriented'], ['hr', 'returned']]) {
  test(`${track} track and its ending fit a phone`, async ({ page }) => {
    await selectTrack(page, track);
    await expectFitsScreen(page);
    await reach(page, ending);
    await page.locator(`#${ending} .file-disposition`).click();
    await expectFitsScreen(page);
  });
}

test('the objectives fit a phone, with references showing', async ({ page }) => {
  await page.locator('#restore summary').click();
  await page.fill('#ref-final', REF.final);
  await page.fill('#ref-violations', REF.violations);
  await page.locator('.objectives summary').click();
  await expectFitsScreen(page);
});

test('the restore panel fits a phone, with feedback showing', async ({ page }) => {
  await page.locator('#restore summary').click();
  await page.fill('#ref-oriented', 'IN1-0000');
  await page.fill('#ref-approved', REF.approved);
  await expectFitsScreen(page);
});

test('the case file follows the ending without a large gap', async ({ page }) => {
  await reach(page, 'approved');
  await page.locator('#approved .file-disposition').click();
  const gap = await page.evaluate(() => document.querySelector('#casefile').getBoundingClientRect().top - document.querySelector('#approved').getBoundingClientRect().bottom);
  expect(gap).toBeLessThanOrEqual(64);
});

test('the loading bar stalls at 99%', async ({ page }) => {
  // The percentage is fixed text: WebKit never applied an animated counter there (it stayed at 0%).
  const label = await page.evaluate(() => getComputedStyle(document.querySelector('.loading-label'), '::after').content);
  expect(label).toContain('99%');
  await page.evaluate(() => document.querySelector('.loading-bar').getAnimations({ subtree: true })
    .filter((a) => a.animationName === 'load').forEach((a) => a.finish()));
  const ratio = await page.evaluate(() => {
    const bar = document.querySelector('.loading-bar');
    return parseFloat(getComputedStyle(bar, '::after').width) / bar.clientWidth;
  });
  expect(ratio).toBeGreaterThan(0.97);
  expect(ratio).toBeLessThan(1);
});
