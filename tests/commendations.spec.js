// Commendations: a flawless track (no hints, violations or rejections) can be claimed into the case file.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, int, reach, countIncrements, ENDINGS } = require('./helpers');

test.beforeEach(async ({ page }) => open(page));

const commended = (page) => countIncrements(page, '.casefile .comm', 'commended');

async function claim(page, ending) {
  await page.locator(`#${ending} .claim-commendation`).click();
  await expect(page.locator(`#${ending} .claimed-note`)).toBeVisible();
  await expect(page.locator(`#${ending} .claim-commendation`)).toBeHidden();
}

test('every ending has a commendation with a one-way claim button', async ({ page }) => {
  for (const ending of Object.keys(ENDINGS)) {
    await expect(page.locator(`#${ending} .commendation #claim-${ending}`)).toHaveCount(1);
  }
});

test('a flawless run shows the stamp, and a claim is recorded in the case file', async ({ page }) => {
  await reach(page, 'oriented');
  await expect(page.locator('#oriented .commend-stamp')).toBeVisible();
  await expect(page.locator('.casefile')).toBeHidden();
  await claim(page, 'oriented');
  await expect(page.locator('.casefile')).toBeVisible();
  await expect(page.locator('.comm--intern .comm-yes')).toBeVisible();
  await expect(page.locator('.comm--standard .comm-no')).toBeVisible();
  expect(await commended(page)).toBe(1);
  // Space on the focused, checked radio can't take it back
  await page.focus('#claim-oriented');
  await page.keyboard.press('Space');
  await expect(page.locator('#claim-oriented')).toBeChecked();
});

test('a hint rules out the commendation', async ({ page }) => {
  await selectTrack(page, 'intern');
  await int.i1(page);
  await page.locator('#room-i2 .hint-request').click();
  await reach(page, 'oriented');
  await expect(page.locator('#oriented .commendation')).toBeHidden();
});

test('a rejected submission rules out the commendation', async ({ page }) => {
  await selectTrack(page, 'intern');
  await int.i1(page);
  await page.locator('label:has(#i-hr)').click();
  await reach(page, 'oriented');
  await expect(page.locator('#oriented .commendation')).toBeHidden();
});

test('a confessed violation rules out the commendation, the masthead one on every track', async ({ page }) => {
  await reach(page, 'oriented');
  await page.locator('.masthead .violation:has(#v-clause) summary').click();
  await page.check('#v-clause');
  await expect(page.locator('#oriented .commendation')).toBeHidden();
});

test('a claimed commendation stays after a later violation', async ({ page }) => {
  await reach(page, 'oriented');
  await claim(page, 'oriented');
  await page.locator('.masthead .violation:has(#v-clause) summary').click();
  await page.check('#v-clause');
  await expect(page.locator('#oriented .commend-stamp')).toBeVisible();
  await expect(page.locator('#oriented .claimed-note')).toBeVisible();
  expect(await commended(page)).toBe(1);
});

test('flaws are counted per track', async ({ page }) => {
  await selectTrack(page, 'intern');
  await int.i1(page);
  await page.locator('#room-i2 .hint-request').click();
  await reach(page, 'approved');
  await expect(page.locator('#approved .commend-stamp')).toBeVisible();
});

test('two endings on one track count once; all five tracks complete the set', { tag: '@long' }, async ({ page }) => {
  test.slow();
  await reach(page, 'hired');
  await claim(page, 'hired');
  // Amend the alternative answer away and claim the intern track's other ending too
  await page.uncheck('#i-stopped');
  await int.i4(page); await int.i5(page);
  await claim(page, 'oriented');
  expect(await commended(page)).toBe(1);
  for (const ending of ['approved', 'severance', 'executed', 'returned']) {
    await reach(page, ending);
    await expect(page.locator('.commendations-complete')).toBeHidden();
    await claim(page, ending);
  }
  expect(await commended(page)).toBe(5);
  await expect(page.locator('.commendations-complete')).toBeVisible();
});

test('commendations are listed in card order', async ({ page }) => {
  const order = await page.locator('.casefile .comm').evaluateAll((els) => els.map((e) => e.className.match(/comm--(\w+)/)[1]));
  expect(order).toEqual(['intern', 'standard', 'management', 'legal', 'hr']);
});
