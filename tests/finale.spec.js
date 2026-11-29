// The final disposition (both tracks finished) and the Cancel button.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, std, ENDINGS, reach } = require('./helpers');

const standardEndings = Object.keys(ENDINGS).filter((k) => ENDINGS[k].track === 'standard');
const managementEndings = Object.keys(ENDINGS).filter((k) => ENDINGS[k].track === 'management');

test.beforeEach(async ({ page }) => open(page));

test('is hidden after only one track', async ({ page }) => {
  await reach(page, 'approved');
  await expect(page.locator('.finale')).toBeHidden();
});

for (const s of standardEndings) {
  for (const m of managementEndings) {
    test(`appears for ${s} + ${m}`, async ({ page }) => {
      await reach(page, s);
      await reach(page, m);
      await expect(page.locator('.finale')).toBeVisible();
      await selectTrack(page, 'standard');
      await expect(page.locator('.finale')).toBeVisible();
      const bothAlternative = ENDINGS[s].alternative && ENDINGS[m].alternative;
      await expect(page.locator('.finale-both-secret')).toBeVisible({ visible: bothAlternative });
    });
  }
}

test('hides again when a track is un-solved', async ({ page }) => {
  await reach(page, 'approved');
  await reach(page, 'severance');
  await expect(page.locator('.finale')).toBeVisible();
  await page.fill('#m-headcount', '4');
  await expect(page.locator('.finale')).toBeHidden();
});

test('Cancel withdraws the application', async ({ page }) => {
  await reach(page, 'approved');
  await reach(page, 'severance');
  await page.locator('.cancel').click();
  await expect(page.locator('.withdrawn')).toBeVisible();
  for (const sel of ['header.masthead', '#compliance', '#management', '.finale']) {
    await expect(page.locator(sel)).toBeHidden();
  }
  await expect(page.locator('.withdrawn a')).toHaveText('Begin again');
});
