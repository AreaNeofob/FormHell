// Standard escape: the main route, wrong answers, and cumulative gates.
const { test, expect } = require('@playwright/test');
const { open, std, countIncrements } = require('./helpers');

test.beforeEach(async ({ page }) => open(page));

test('rooms unlock in order and the ending appears', async ({ page }) => {
  const rooms = ['.room--identity', '.room--temporal', '.room--emergency', '.room--consent', '.room--exit'];
  await expect(page.locator('.room--identity')).toBeVisible();
  for (const r of rooms.slice(1)) await expect(page.locator(r)).toBeHidden();
  const steps = [std.r1, std.r2, std.r3, std.r4, std.r5];
  for (let i = 0; i < steps.length; i++) {
    await steps[i](page);
    await expect(page.locator(`${rooms[i]} .stamp:not(.stamp--secret)`)).toBeVisible();
    expect(await countIncrements(page, '#compliance .steps .step', 'resolved')).toBe(i + 1);
    if (i + 1 < rooms.length) await expect(page.locator(rooms[i + 1])).toBeVisible();
  }
  await expect(page.locator('#approved')).toBeVisible();
  await expect(page.locator('#compliance .ending:visible')).toHaveCount(1);
  await expect(page.locator('#compliance .progress-label--standard')).toBeVisible();
});

test('answers are accepted in any letter case', async ({ page }) => {
  await page.fill('#identity', 'UnAsSiGnEd');
  await expect(page.locator('.room--temporal')).toBeVisible();
});

test('Room 1 rejects a wrong name', async ({ page }) => {
  await page.fill('#identity', 'Jonas');
  await expect(page.locator('#identity-message')).toBeVisible();
  await expect(page.locator('.room--temporal')).toBeHidden();
});

test('Room 2 wrong answer', async ({ page }) => {
  await std.r1(page);
  await page.check('#temporal-birth');
  await expect(page.locator('.feedback--birth')).toBeVisible();
  await expect(page.locator('.room--emergency')).toBeHidden();
  await expect(page.locator('.room--temporal .stamp')).toHaveCount(2);
  await expect(page.locator('.room--temporal .stamp:visible')).toHaveCount(0);
});

test('Room 3 wrong answers', async ({ page }) => {
  await std.r1(page); await std.r2(page);
  for (const [id, cls] of [['contact-family', 'family'], ['contact-authorities', 'authorities']]) {
    await page.check(`#${id}`);
    await expect(page.locator(`.room--emergency .feedback--${cls}`)).toBeVisible();
    await expect(page.locator('.room--consent')).toBeHidden();
  }
});

test('Room 4 rejects over-consent', async ({ page }) => {
  await std.r1(page); await std.r2(page); await std.r3(page);
  await page.check('#terms'); await page.check('#nonbinding'); await page.check('#read');
  await expect(page.locator('.room--consent .feedback--bad:visible')).not.toHaveCount(0);
  await expect(page.locator('.room--exit')).toBeHidden();
  await page.uncheck('#read');
  await expect(page.locator('.room--consent .feedback--bad:visible')).toHaveCount(0);
  await expect(page.locator('.room--exit')).toBeVisible();
});

test('Room 5 rejects a wrong statement', async ({ page }) => {
  await std.r1(page); await std.r2(page); await std.r3(page); await std.r4(page);
  await page.fill('#final-name', 'Jonas');
  await expect(page.locator('.room--exit .feedback--bad:visible')).not.toHaveCount(0);
  await std.r5(page);
  await expect(page.locator('.room--exit .feedback--bad:visible')).toHaveCount(0);
  await expect(page.locator('#approved')).toBeVisible();
});

test('un-solving an earlier room hides everything after it', async ({ page }) => {
  for (const s of [std.r1, std.r2, std.r3, std.r4, std.r5]) await s(page);
  await expect(page.locator('#approved')).toBeVisible();
  await page.fill('#identity', 'nobody');
  for (const r of ['.room--temporal', '.room--emergency', '.room--consent', '.room--exit', '#approved']) {
    await expect(page.locator(r)).toBeHidden();
  }
  expect(await countIncrements(page, '#compliance .steps .step', 'resolved')).toBe(0);
});

test('red alert plays when Room 3 is solved', async ({ page }) => {
  await std.r1(page); await std.r2(page);
  const alertName = () => page.evaluate(() => getComputedStyle(document.body, '::after').animationName);
  expect(await alertName()).toBe('none');
  await std.r3(page);
  expect(await alertName()).toBe('redalert');
});
