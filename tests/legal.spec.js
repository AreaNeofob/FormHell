// Legal track: route, wrong answers and the clock.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, leg, reach, countIncrements, clockStates } = require('./helpers');

test.beforeEach(async ({ page }) => { await open(page); await selectTrack(page, 'legal'); });

test('rooms unlock in order and the ending appears', async ({ page }) => {
  const rooms = ['#room-l1', '#room-l2', '#room-l3', '#room-l4', '#room-l5'];
  for (const r of rooms.slice(1)) await expect(page.locator(r)).toBeHidden();
  const steps = [leg.l1, leg.l2, leg.l3, leg.l4, leg.l5];
  for (let i = 0; i < steps.length; i++) {
    await steps[i](page);
    await expect(page.locator(`${rooms[i]} .stamp:not(.stamp--secret)`)).toBeVisible();
    expect(await countIncrements(page, '#legal .steps .step', 'resolved')).toBe(i + 1);
    if (i + 1 < rooms.length) await expect(page.locator(rooms[i + 1])).toBeVisible();
  }
  await expect(page.locator('#executed')).toBeVisible();
  await expect(page.locator('#legal .ending:visible')).toHaveCount(1);
});

test('L1 wrong answers', async ({ page }) => {
  for (const id of ['applicant', 'both', 'nobody']) {
    await page.check(`#l-${id}`);
    await expect(page.locator(`.feedback--${id}`)).toBeVisible();
    await expect(page.locator('#room-l2')).toBeHidden();
  }
});

test('L2 accepts only the name the Agreement gives you', async ({ page }) => {
  await leg.l1(page);
  for (const v of ['Jonas', 'Applicant', 'the applicants']) {
    await page.fill('#l-signature', v);
    await expect(page.locator('#room-l2 .feedback--bad')).toBeVisible();
    await expect(page.locator('#room-l3')).toBeHidden();
  }
  await page.fill('#l-signature', 'THE APPLICANT');
  await expect(page.locator('#room-l3')).toBeVisible();
});

test('L3 wrong jurisdictions', async ({ page }) => {
  await leg.l1(page); await leg.l2(page);
  for (const v of ['sweden', 'usa', 'international']) {
    await page.selectOption('#l-law', v);
    await expect(page.locator('#room-l3 .feedback--bad')).toBeVisible();
    await expect(page.locator('#room-l4')).toBeHidden();
  }
});

test('L4 rejects clause 7, and "You" without the surviving clauses', async ({ page }) => {
  await leg.l1(page); await leg.l2(page); await leg.l3(page);
  await page.check('#l-you');
  await expect(page.locator('#room-l4 .feedback--bad')).toBeVisible();
  await page.uncheck('#l-you');
  await leg.l4(page);
  await expect(page.locator('#room-l5')).toBeVisible();
  await page.check('#l-c7');
  await expect(page.locator('#room-l4 .feedback--bad')).toBeVisible();
  await expect(page.locator('#room-l5')).toBeHidden();
});

test('L5 accepts "this form" or "the laws of this form", rejects other parties', async ({ page }) => {
  for (const s of [leg.l1, leg.l2, leg.l3, leg.l4]) await s(page);
  await page.fill('#l-exec-name', 'the applicant');
  await page.fill('#l-exec-party', 'the applicant');
  await page.fill('#l-exec-law', 'the laws of this form');
  await expect(page.locator('#room-l5 .feedback--bad')).toBeVisible();
  await expect(page.locator('#executed')).toBeHidden();
  await page.fill('#l-exec-party', 'The Company');
  await expect(page.locator('#executed')).toBeVisible();
});

test('un-solving an earlier room hides everything after it', async ({ page }) => {
  for (const s of [leg.l1, leg.l2, leg.l3, leg.l4, leg.l5]) await s(page);
  await page.check('#l-both');
  for (const r of ['#room-l2', '#room-l3', '#room-l4', '#room-l5', '#executed']) await expect(page.locator(r)).toBeHidden();
});

test('the clock freezes on a legal ending', async ({ page }) => {
  await reach(page, 'clauseten');
  expect(await clockStates(page)).toEqual(['paused', 'paused']);
});
