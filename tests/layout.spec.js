// Layout on a phone-sized screen: nothing may be wider than the viewport.
const { test, expect } = require('@playwright/test');
const { open, reach, selectTrack } = require('./helpers');

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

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
