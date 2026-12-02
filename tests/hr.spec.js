// HR track: process applicant 4471, whose personnel file holds the Standard track's answers.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, hr, std, reach, countIncrements, clockStates } = require('./helpers');

test.beforeEach(async ({ page }) => { await open(page); await selectTrack(page, 'hr'); });

test('the personnel file is always visible and repeats the Standard track’s answers', async ({ page }) => {
  const file = page.locator('#hr-file');
  await expect(file).toBeVisible();
  const value = (term) => file.locator(`dt:text-is("${term}") + dd`);
  await expect(value('Name')).toHaveText('UNASSIGNED');
  await expect(value('Start date')).toHaveText('Before');
  await expect(value('Emergency contact')).toHaveText('The emergency');
  await expect(value('Consent on file')).toContainText('I am the terms.');
  await expect(value('Consent on file')).toContainText('non-binding');
  // ...which are the answers the Standard track accepts
  await selectTrack(page, 'standard');
  await page.fill('#identity', 'UNASSIGNED');
  await std.r2(page); await std.r3(page); await std.r4(page);
  await expect(page.locator('#room-5')).toBeVisible();
});

test('rooms unlock in order and the ending appears', async ({ page }) => {
  const rooms = ['#room-h1', '#room-h2', '#room-h3', '#room-h4', '#room-h5'];
  for (const r of rooms.slice(1)) await expect(page.locator(r)).toBeHidden();
  const steps = [hr.h1, hr.h2, hr.h3, hr.h4, hr.h5];
  for (let i = 0; i < steps.length; i++) {
    await steps[i](page);
    await expect(page.locator(`${rooms[i]} .stamp:not(.stamp--secret)`)).toBeVisible();
    expect(await countIncrements(page, '#hr .steps .step', 'resolved')).toBe(i + 1);
    if (i + 1 < rooms.length) await expect(page.locator(rooms[i + 1])).toBeVisible();
  }
  await expect(page.locator('#returned')).toBeVisible();
  await expect(page.locator('#hr .ending:visible')).toHaveCount(1);
  expect(await clockStates(page)).toEqual(['paused', 'paused']);
});

test('H1 wants the file number, not the status', async ({ page }) => {
  await page.fill('#h-label', 'unassigned');
  await expect(page.locator('#room-h1 .feedback--bad:visible')).not.toHaveCount(0);
  await expect(page.locator('#room-h2')).toBeHidden();
  await page.fill('#h-label', '4471');
  await expect(page.locator('#room-h2')).toBeVisible();
});

test('H3 wants exactly the emergency and the terms', async ({ page }) => {
  await hr.h1(page); await hr.h2(page);
  await hr.h3(page);
  await expect(page.locator('#room-h4')).toBeVisible();
  for (const id of ['h-notify-family', 'h-notify-authorities', 'h-notify-applicant', 'h-notify-manager']) {
    await page.check(`#${id}`);
    await expect(page.locator('#room-h3 .feedback--bad:visible')).not.toHaveCount(0);
    await expect(page.locator('#room-h4')).toBeHidden();
    await page.uncheck(`#${id}`);
    await expect(page.locator('#room-h4')).toBeVisible();
  }
  await page.uncheck('#h-notify-terms');
  await expect(page.locator('#room-h4')).toBeHidden();
});

test('H5 accepts the earlier answers, with or without "the"', async ({ page }) => {
  for (const s of [hr.h1, hr.h2, hr.h3, hr.h4]) await s(page);
  await hr.h5(page);
  await expect(page.locator('#returned')).toBeVisible();
  await page.fill('#h-slip-interview', 'signed');
  await expect(page.locator('#room-h5 .feedback--bad:visible')).not.toHaveCount(0);
  await expect(page.locator('#returned')).toBeHidden();
  await page.fill('#h-slip-interview', 'UNSIGNED');
  await page.fill('#h-slip-emergency', 'Emergency');
  await page.fill('#h-slip-terms', 'the terms');
  await expect(page.locator('#returned')).toBeVisible();
});

test('the alternative ending is "Conflict of interest"', async ({ page }) => {
  await reach(page, 'conflict');
  await expect(page.locator('#hr .progress-label--secret')).toBeVisible();
  await expect(page.locator('#room-h5')).toBeHidden();
  await expect(page.locator('#room-h4 .stamp--secret')).toBeVisible();
  expect(await clockStates(page)).toEqual(['paused', 'paused']);
});

test('HR ratings use the HR violations', async ({ page }) => {
  await reach(page, 'returned');
  const rank = (r) => page.locator(`#returned .rank--${r}`);
  await expect(rank('exemplary')).toBeVisible();
  for (const [where, id] of [['#hr-file', 'v-reason'], ['#room-h4', 'v-envelope']]) {
    await page.locator(`${where} .violation:has(#${id}) summary`).click();
    await page.check(`#${id}`);
  }
  await expect(rank('adequate')).toBeVisible();
  await selectTrack(page, 'standard');
  await page.locator('.masthead .violation summary').click();
  await page.check('#v-clause');
  await selectTrack(page, 'hr');
  await expect(rank('offender')).toBeVisible();
});
