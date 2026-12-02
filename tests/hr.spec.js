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

test('the rooms send you to the Handbook instead of quoting it', async ({ page }) => {
  const handbook = page.locator('#hr-handbook');
  await expect(handbook).toBeVisible();
  await expect(handbook.locator('details summary')).toHaveText(['Section 1 — Files', 'Section 2 — Service', 'Section 3 — Notification', 'Section 4 — Decisions', 'Section 5 — Return slips', 'Section 6 — Conduct', 'Section 9 — Amendments']);
  for (const amendment of ['1.3a', '3.2a', '4.3a']) await expect(handbook).toContainText(amendment);
  for (const room of ['#room-h1', '#room-h2', '#room-h3', '#room-h4']) {
    await expect(page.locator(room)).toContainText('according to the Handbook');
  }
  await expect(page.locator('#hr .room')).not.toContainText(['HR Policy']);
});

test('H1 wants the file number, without the status or the prefix (1.3a)', async ({ page }) => {
  await expect(page.locator('#hr-file-title')).toHaveText('Personnel file no. 0-0/4471');
  for (const wrong of ['unassigned', '0-0/4471', '0-04471']) {
    await page.fill('#h-label', wrong);
    await expect(page.locator('#room-h1 .feedback--bad:visible')).not.toHaveCount(0);
    await expect(page.locator('#room-h2')).toBeHidden();
  }
  await page.fill('#h-label', '4471');
  await expect(page.locator('#room-h2')).toBeVisible();
});

test('H3 wants only the emergency: the terms are the applicant (3.2a), the line manager is processing it (3.5)', async ({ page }) => {
  await hr.h1(page); await hr.h2(page);
  await hr.h3(page);
  await expect(page.locator('#room-h4')).toBeVisible();
  for (const id of ['h-notify-family', 'h-notify-authorities', 'h-notify-terms', 'h-notify-applicant', 'h-notify-manager']) {
    await page.check(`#${id}`);
    await expect(page.locator('#room-h3 .feedback--bad:visible')).not.toHaveCount(0);
    await expect(page.locator('#room-h4')).toBeHidden();
    await page.uncheck(`#${id}`);
    await expect(page.locator('#room-h4')).toBeVisible();
  }
  await page.uncheck('#h-notify-emergency');
  await expect(page.locator('#room-h4')).toBeHidden();
});

test('H5 needs the return code from Policy 5.2 and accepts "the" or not', async ({ page }) => {
  for (const s of [hr.h1, hr.h2, hr.h3, hr.h4]) await s(page);
  await hr.h5(page);
  await expect(page.locator('#returned')).toBeVisible();
  await page.fill('#h-slip-interview', 'signed');
  await expect(page.locator('#room-h5 .feedback--bad:visible')).not.toHaveCount(0);
  await expect(page.locator('#returned')).toBeHidden();
  await page.fill('#h-slip-interview', 'UNSIGNED');
  await page.fill('#h-slip-emergency', 'Emergency');
  await expect(page.locator('#returned')).toBeVisible();
  // 4471 backwards, then one party notified
  for (const wrong of ['4471', '1744', '17442', '44711']) {
    await page.fill('#h-slip-code', wrong);
    await expect(page.locator('#returned')).toBeHidden();
  }
  for (const right of ['17441', '1744 1', '1744-1']) {
    await page.fill('#h-slip-code', right);
    await expect(page.locator('#returned')).toBeVisible();
  }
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
