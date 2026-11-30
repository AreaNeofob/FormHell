// Layout on a phone-sized screen: nothing may be wider than the viewport.
const { test, expect } = require('@playwright/test');
const { open, reach, selectTrack } = require('./helpers');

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

for (const [track, ending] of [['standard', 'approved'], ['management', 'severance'], ['legal', 'executed']]) {
  test(`${track} track and its ending fit a phone`, async ({ page }) => {
    await selectTrack(page, track);
    await expectFitsScreen(page);
    await reach(page, ending);
    await page.locator(`#${ending} .file-disposition`).click();
    await expectFitsScreen(page);
  });
}

test('the case file follows the ending without a large gap', async ({ page }) => {
  await reach(page, 'approved');
  await page.locator('#approved .file-disposition').click();
  const gap = await page.evaluate(() => document.querySelector('#casefile').getBoundingClientRect().top - document.querySelector('#approved').getBoundingClientRect().bottom);
  expect(gap).toBeLessThanOrEqual(64);
});

test('the loading percentage counts up to 99', async ({ page }) => {
  // The percentage is a counter on an inherited, animated property (as with the clock, which Safari repaints).
  await page.evaluate(() => document.body.getAnimations().filter((a) => a.animationName === 'load-pct').forEach((a) => a.finish()));
  // Read it from the label element: its ::after inherits the value, and WebKit doesn't report
  // inherited custom properties through getComputedStyle(…, '::after').
  const pct = await page.evaluate(() => getComputedStyle(document.querySelector('.loading-label')).getPropertyValue('--pct').trim());
  expect(pct).toBe('99');
});
