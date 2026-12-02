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

test('the Agreement and its Schedules are shown before L1', async ({ page }) => {
  await expect(page.locator('#agreement')).toBeVisible();
  for (const schedule of ['Schedule A', 'Schedule B', 'Schedule C']) {
    await expect(page.locator('#agreement summary', { hasText: schedule })).toBeVisible();
  }
});

// Each room's naive answer (the one before Schedule C's amendments) must now be wrong.
test('L1: the Company was struck out of clause 4 by amendment C1', async ({ page }) => {
  for (const id of ['company', 'both', 'nobody', 'signsfirst', 'schedules']) {
    await page.check(`#l-${id}`);
    await expect(page.locator(`.feedback--${id}`)).toBeVisible();
    await expect(page.locator('#room-l2')).toBeHidden();
  }
  await page.check('#l-applicant');
  await expect(page.locator('#room-l2')).toBeVisible();
});

test('L2: only the amended name is accepted', async ({ page }) => {
  await leg.l1(page);
  for (const v of ['the applicant', 'Jonas', 'undersigned']) {
    await page.fill('#l-signature', v);
    await expect(page.locator('#room-l2 .feedback--bad:visible')).not.toHaveCount(0);
    await expect(page.locator('#room-l3')).toBeHidden();
  }
  await page.fill('#l-signature', 'THE UNDERSIGNED');
  await expect(page.locator('#room-l3')).toBeVisible();
});

test('L3: "this form" and other jurisdictions are wrong', async ({ page }) => {
  await leg.l1(page); await leg.l2(page);
  for (const v of ['form', 'sweden', 'department', 'international']) {
    await page.check(`#lq-${v}`);
    await expect(page.locator('#room-l3 .feedback--bad:visible')).not.toHaveCount(0);
    await expect(page.locator('#room-l4')).toBeHidden();
  }
});

test('L4: clause 5 no longer survives, clause 15 never did, "You" needs the right clauses', async ({ page }) => {
  await leg.l1(page); await leg.l2(page); await leg.l3(page);
  for (const id of ['l-c3', 'l-c5', 'l-c9']) await page.check(`#${id}`);
  await expect(page.locator('#room-l5')).toBeHidden();
  await page.check('#l-you');
  await expect(page.locator('#room-l4 .feedback--bad:visible')).not.toHaveCount(0);
  await expect(page.locator('#clauseten')).toBeHidden();
  await page.uncheck('#l-you'); await page.uncheck('#l-c5');
  await page.check('#l-c7');
  await expect(page.locator('#room-l5')).toBeVisible();
  await page.check('#l-c15');
  await expect(page.locator('#room-l4 .feedback--bad:visible')).not.toHaveCount(0);
  await expect(page.locator('#room-l5')).toBeHidden();
});

test('L5: the execution block uses the amended answers', async ({ page }) => {
  for (const s of [leg.l1, leg.l2, leg.l3, leg.l4]) await s(page);
  // The pre-amendment answers
  await page.fill('#l-exec-name', 'the applicant');
  await page.fill('#l-exec-party', 'the company');
  await page.fill('#l-exec-law', 'this form');
  await expect(page.locator('#room-l5 .feedback--bad:visible')).not.toHaveCount(0);
  await expect(page.locator('#executed')).toBeHidden();
  await page.fill('#l-exec-name', 'the undersigned');
  await page.fill('#l-exec-party', 'the applicant');
  await page.fill('#l-exec-law', 'the laws of schedule a');
  await expect(page.locator('#executed')).toBeVisible();
});

test('un-solving an earlier room hides everything after it', async ({ page }) => {
  for (const s of [leg.l1, leg.l2, leg.l3, leg.l4, leg.l5]) await s(page);
  await page.fill('#l-signature', 'the applicant');
  for (const r of ['#room-l3', '#room-l4', '#room-l5', '#executed']) await expect(page.locator(r)).toBeHidden();
});

test('the clock freezes on a legal ending', async ({ page }) => {
  await reach(page, 'clauseten');
  expect(await clockStates(page)).toEqual(['paused', 'paused']);
});

test.describe('rejected submissions', () => {
  const rejected = (page) => countIncrements(page, '#legal .rejectable', 'rejected');

  test('a wrong answer is stamped, stays on file and cannot be withdrawn', async ({ page }) => {
    await page.locator('label:has(#l-company)').click();
    await expect(page.locator('#l-company')).toBeChecked();
    await expect(page.locator('label:has(#l-company)')).toHaveCSS('pointer-events', 'none');
    await page.focus('#l-company');
    await page.keyboard.press('Space');
    await expect(page.locator('#l-company')).toBeChecked();
    expect(await rejected(page)).toBe(1);
    // Answering correctly afterwards solves the room but keeps the rejection on file
    await leg.l1(page);
    await expect(page.locator('#room-l2')).toBeVisible();
    await expect(page.locator('#l-company')).toBeChecked();
    await expect(page.locator('#room-l1 .feedback--bad:visible')).toHaveCount(0);
    expect(await rejected(page)).toBe(1);
  });

  test('rejections in L1 and L3 add up and cost the Exemplary rating', async ({ page }) => {
    await page.check('#l-both');
    await page.check('#l-nobody');
    await leg.l1(page); await leg.l2(page);
    await page.check('#lq-form');
    await expect(page.locator('#room-l3 .feedback--bad:visible')).not.toHaveCount(0);
    expect(await rejected(page)).toBe(3);
    await leg.l3(page);
    await expect(page.locator('#room-l3 .feedback--bad:visible')).toHaveCount(0);
    await leg.l4(page); await leg.l5(page);
    await expect(page.locator('#executed .rank--adequate')).toBeVisible();
    await expect(page.locator('#executed .rank--exemplary')).toBeHidden();
  });

  test('a clean run keeps Exemplary and shows no rejections', async ({ page }) => {
    await reach(page, 'executed');
    expect(await rejected(page)).toBe(0);
    await expect(page.locator('#executed .rank--exemplary')).toBeVisible();
  });

  test('"No law" is an alternative, not a submission: it can be taken back either way', async ({ page }) => {
    await leg.l1(page); await leg.l2(page);
    await page.check('#lq-none');
    await expect(page.locator('#selfgoverning')).toBeVisible();
    await page.uncheck('#lq-none');
    await expect(page.locator('#selfgoverning')).toBeHidden();
    await leg.l3(page);
    await expect(page.locator('#room-l4')).toBeVisible();
    await page.check('#lq-none');
    await expect(page.locator('#selfgoverning')).toBeVisible();
    await expect(page.locator('#room-l4')).toBeHidden();
    await page.uncheck('#lq-none');
    await expect(page.locator('#room-l4')).toBeVisible();
    expect(await rejected(page)).toBe(0);
  });
});
