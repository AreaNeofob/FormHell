// Hints, violations, scorecard counts and ratings.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, std, reach, countIncrements } = require('./helpers');

test.beforeEach(async ({ page }) => open(page));

const hintCount = (page, main) => countIncrements(page, `${main} .hint`, 'hints');
const violationCount = (page) => countIncrements(page, '.violation', 'violations');

async function confess(page, scope, id) {
  await page.locator(`${scope} .violation:has(#${id}) summary`).click();
  await page.check(`#${id}`);
  await expect(page.locator(`${scope} .violation:has(#${id}) .violation-note`)).toBeVisible();
}

test('a clicked hint opens and stays logged', async ({ page }) => {
  await std.r1(page);
  await expect(page.locator('.room--temporal .hint-text')).toBeHidden();
  await page.locator('.room--temporal .hint-request').click();
  await expect(page.locator('.room--temporal .hint-text')).toBeVisible();
  await expect(page.locator('.room--temporal .hint-logged')).toBeVisible();
  await expect(page.locator('.room--temporal .hint-request')).toBeHidden();
  expect(await hintCount(page, '#compliance')).toBe(1);
});

test('a hint opened by keyboard cannot be un-logged with Space', async ({ page }) => {
  await std.r1(page); await std.r2(page); await std.r3(page);
  await page.focus('.room--consent .hint input');
  await page.keyboard.press('Space');
  await expect(page.locator('.room--consent .hint-text')).toBeVisible();
  await page.keyboard.press('Space');
  await page.keyboard.press('Space');
  await expect(page.locator('.room--consent .hint input')).toBeChecked();
});

test('standard ratings: exemplary, adequate, repeat offender', async ({ page }) => {
  await reach(page, 'approved');
  const rank = (r) => page.locator(`#approved .rank--${r}`);
  await expect(rank('exemplary')).toBeVisible();
  await expect(rank('adequate')).toBeHidden();
  await page.locator('.room--exit .hint-request').click();
  await expect(rank('adequate')).toBeVisible();
  await expect(rank('exemplary')).toBeHidden();
  await confess(page, '.masthead', 'v-clause');
  await confess(page, '.room--temporal', 'v-redacted');
  await confess(page, '.room--emergency', 'v-footnote');
  expect(await violationCount(page)).toBe(3);
  await expect(rank('offender')).toBeVisible();
  await expect(rank('adequate')).toBeHidden();
});

test('management ratings use the management violations', async ({ page }) => {
  await reach(page, 'severance');
  const rank = (r) => page.locator(`#severance .rank--${r}`);
  await expect(rank('exemplary')).toBeVisible();
  await selectTrack(page, 'standard');
  await confess(page, '.masthead', 'v-clause');
  await selectTrack(page, 'management');
  await expect(rank('adequate')).toBeVisible();
  await confess(page, '.room--headcount', 'v-interns');
  await confess(page, '.room--effective', 'v-record');
  await expect(rank('offender')).toBeVisible();
  // Management violations don't make the standard track a repeat offender.
  await selectTrack(page, 'standard');
  await reach(page, 'approved');
  await expect(page.locator('#approved .rank--adequate')).toBeVisible();
});

test('legal ratings use the legal violations', async ({ page }) => {
  await reach(page, 'executed');
  const rank = (r) => page.locator(`#executed .rank--${r}`);
  await expect(rank('exemplary')).toBeVisible();
  await page.locator('#room-l5 .hint-request').click();
  await expect(rank('adequate')).toBeVisible();
  await confess(page, '#room-l1', 'v-definition');
  await confess(page, '#room-l4', 'v-dagger');
  await expect(rank('adequate')).toBeVisible();
  await selectTrack(page, 'standard');
  await confess(page, '.masthead', 'v-clause');
  await selectTrack(page, 'legal');
  await expect(rank('offender')).toBeVisible();
});

test('hints in the hidden track are not counted', async ({ page }) => {
  await std.r1(page);
  await page.locator('.room--temporal .hint-request').click();
  await selectTrack(page, 'management');
  expect(await hintCount(page, 'body')).toBe(0);
  await selectTrack(page, 'standard');
  expect(await hintCount(page, 'body')).toBe(1);
});
