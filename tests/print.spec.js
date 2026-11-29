// Printing shows only the unlocked ending.
const { test, expect } = require('@playwright/test');
const { open, reach } = require('./helpers');

test('print shows only the ending', async ({ page }) => {
  await open(page);
  await reach(page, 'approved');
  await page.locator('#approved .file-disposition').click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#approved')).toBeVisible();
  for (const sel of ['header.masthead', '#compliance .progress', '.room--identity', '.casefile', '#approved .filed-note', '#approved .escape-link']) {
    await expect(page.locator(sel)).toBeHidden();
  }
});

test('print shows nothing extra before an ending is reached', async ({ page }) => {
  await open(page);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.ending:visible')).toHaveCount(0);
  await expect(page.locator('.room:visible')).toHaveCount(0);
});
