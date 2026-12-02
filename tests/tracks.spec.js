// Track selection and the opening screen.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, std, mgt } = require('./helpers');

test.beforeEach(async ({ page }) => open(page));

test('standard track is shown by default', async ({ page }) => {
  await expect(page.locator('#compliance')).toBeVisible();
  await expect(page.locator('#management')).toBeHidden();
  await expect(page.locator('#legal')).toBeHidden();
  await expect(page.locator('#intern')).toBeHidden();
  await expect(page.locator('#hr')).toBeHidden();
  await expect(page.locator('.button--standard')).toBeVisible();
  await expect(page.locator('.button--management')).toBeHidden();
  await expect(page.locator('.button--legal')).toBeHidden();
  await expect(page.locator('.button--intern')).toBeHidden();
  await expect(page.locator('.button--hr')).toBeHidden();
});

test('the Intern track is listed first, as the place to start', async ({ page }) => {
  await expect(page.locator('.track-option').first()).toContainText('Intern track');
  await expect(page.locator('.track-option').first()).toContainText('Start with this one');
});

test('the HR track is listed last, after the Standard escape it builds on', async ({ page }) => {
  await expect(page.locator('.track-option').last()).toContainText('HR track');
  await expect(page.locator('.track-option').last()).toContainText('Best after the Standard escape');
});

test('each track shows only its own main and Begin button', async ({ page }) => {
  for (const [track, main, button] of [['management', '#management', '.button--management'], ['legal', '#legal', '.button--legal'], ['intern', '#intern', '.button--intern'], ['hr', '#hr', '.button--hr'], ['standard', '#compliance', '.button--standard']]) {
    await selectTrack(page, track);
    await expect(page.locator('main.shell:visible')).toHaveCount(1);
    await expect(page.locator(main)).toBeVisible();
    await expect(page.locator('.masthead .button:visible')).toHaveCount(1);
    await expect(page.locator(button)).toBeVisible();
  }
});

test('switching tracks swaps the visible main and keeps each track’s answers', async ({ page }) => {
  await std.r1(page); await std.r2(page);
  await selectTrack(page, 'management');
  await expect(page.locator('#compliance')).toBeHidden();
  await expect(page.locator('#management')).toBeVisible();
  await expect(page.locator('.button--management')).toBeVisible();
  await mgt.m1(page);
  await selectTrack(page, 'standard');
  await expect(page.locator('.room--emergency')).toBeVisible();
  await selectTrack(page, 'management');
  await expect(page.locator('.room--budget')).toBeVisible();
});

test('the red alert replays after switching back to the standard track', async ({ page }) => {
  await std.r1(page); await std.r2(page); await std.r3(page);
  const alertName = () => page.evaluate(() => getComputedStyle(document.body, '::after').animationName);
  await selectTrack(page, 'management');
  expect(await alertName()).toBe('none');
  await selectTrack(page, 'standard');
  expect(await alertName()).toBe('redalert');
});

test('the masthead shows the control number', async ({ page }) => {
  await expect(page.locator('.control-no')).toHaveText(/^Control No\. DEA-0-0-\d{4} · Complaints$/);
});

test('the repository is linked from the masthead corner and the footer', async ({ page }) => {
  await expect(page.locator('.control-no a')).toBeVisible();
  await expect(page.locator('.control-no a')).toHaveAttribute('href', 'https://github.com/AreaNeofob/FormHell/issues');
  await expect(page.locator('.site-footer a', { hasText: 'File a complaint' })).toBeVisible();
});
