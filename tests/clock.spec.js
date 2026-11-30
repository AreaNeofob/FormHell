// The processing-time clock.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, std, reach, clockValue, clockSettled, clockStates } = require('./helpers');

const seconds = (c) => c.m * 60 + c.s;

test('runs from page load', async ({ page }) => {
  await open(page);
  await expect.poll(async () => seconds(await clockValue(page)), { timeout: 5000 }).toBeGreaterThanOrEqual(2);
  expect(await clockStates(page)).toEqual(['running', 'running']);
  await expect(page.locator('#compliance .progress-clock')).toBeVisible();
});

test('freezes on an ending and resumes when answers are amended', async ({ page }) => {
  await open(page);
  await reach(page, 'perpetual');
  expect(await clockStates(page)).toEqual(['paused', 'paused']);
  await clockSettled(page);
  const frozen = seconds(await clockValue(page));
  await page.waitForTimeout(1500);
  expect(seconds(await clockValue(page))).toBe(frozen);
  await page.uncheck('#temporal-immediately');
  await std.r2(page);
  expect(await clockStates(page)).toEqual(['running', 'running']);
});

test('resumes when switching to the other track', async ({ page }) => {
  await open(page);
  await reach(page, 'approved');
  expect(await clockStates(page)).toEqual(['paused', 'paused']);
  await selectTrack(page, 'management');
  expect(await clockStates(page)).toEqual(['running', 'running']);
});

test('shows minutes and seconds', async ({ page }) => {
  await open(page);
  await page.evaluate(() => document.body.getAnimations().forEach((a) => { if (a.animationName.startsWith('clock')) a.currentTime = 125500; }));
  await expect.poll(() => clockValue(page)).toEqual({ m: 2, s: 5 });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('is not fast-forwarded', async ({ page }) => {
    await open(page);
    await page.waitForTimeout(1200);
    const c = await clockValue(page);
    expect(c.m).toBe(0);
    expect(c.s).toBeLessThan(10);
  });
});
