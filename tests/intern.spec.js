// Intern track: the tutorial route, its lessons and its endings.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, int, reach, countIncrements, clockStates } = require('./helpers');

test.beforeEach(async ({ page }) => { await open(page); await selectTrack(page, 'intern'); });

test('rooms unlock in order and the ending appears', async ({ page }) => {
  const rooms = ['#room-i1', '#room-i2', '#room-i3', '#room-i4', '#room-i5'];
  for (const r of rooms.slice(1)) await expect(page.locator(r)).toBeHidden();
  const steps = [int.i1, int.i2, int.i3, int.i4, int.i5];
  for (let i = 0; i < steps.length; i++) {
    await steps[i](page);
    await expect(page.locator(`${rooms[i]} .stamp:not(.stamp--secret)`)).toBeVisible();
    expect(await countIncrements(page, '#intern .steps .step', 'resolved')).toBe(i + 1);
    if (i + 1 < rooms.length) await expect(page.locator(rooms[i + 1])).toBeVisible();
  }
  await expect(page.locator('#oriented')).toBeVisible();
  await expect(page.locator('#intern .ending:visible')).toHaveCount(1);
});

test('every room has an orientation note explaining a mechanic', async ({ page }) => {
  for (const s of [int.i1, int.i2, int.i3, int.i4]) await s(page);
  for (const room of ['#room-i1', '#room-i2', '#room-i3', '#room-i4', '#room-i5']) {
    await expect(page.locator(`${room} .orientation`)).toBeVisible();
  }
});

test('I1 accepts only the title from the Handbook', async ({ page }) => {
  await page.fill('#i-title', 'Jonas');
  await expect(page.locator('#room-i1 .feedback--bad:visible')).not.toHaveCount(0);
  await expect(page.locator('#room-i2')).toBeHidden();
  await page.fill('#i-title', 'INTERN');
  await expect(page.locator('#room-i2')).toBeVisible();
});

test('I3 wants exactly title and start date', async ({ page }) => {
  await int.i1(page); await int.i2(page);
  await page.check('#i-tag-name');
  await expect(page.locator('#room-i3 .feedback--bad:visible')).not.toHaveCount(0);
  await int.i3(page);
  await expect(page.locator('#room-i4')).toBeHidden();
  await page.uncheck('#i-tag-name');
  await expect(page.locator('#room-i4')).toBeVisible();
  await page.check('#i-tag-salary');
  await expect(page.locator('#room-i4')).toBeHidden();
});

test('I5 accepts the earlier answers', async ({ page }) => {
  for (const s of [int.i1, int.i2, int.i3, int.i4]) await s(page);
  await page.fill('#i-out-title', 'intern');
  await page.fill('#i-out-coffee', 'my manager');
  await expect(page.locator('#room-i5 .feedback--bad:visible')).not.toHaveCount(0);
  await page.fill('#i-out-coffee', 'Coffee machine');
  await expect(page.locator('#oriented')).toBeVisible();
});

test('the alternative ending is "Probation ended"', async ({ page }) => {
  await reach(page, 'hired');
  await expect(page.locator('#intern .progress-label--secret')).toBeVisible();
  await expect(page.locator('#room-i5')).toBeHidden();
  expect(await clockStates(page)).toEqual(['paused', 'paused']);
});

test('intern ratings use the intern violations', async ({ page }) => {
  await reach(page, 'oriented');
  const rank = (r) => page.locator(`#oriented .rank--${r}`);
  await expect(rank('exemplary')).toBeVisible();
  for (const [room, id] of [['#room-i1', 'v-handbook'], ['#room-i3', 'v-salary']]) {
    await page.locator(`${room} .violation:has(#${id}) summary`).click();
    await page.check(`#${id}`);
  }
  await expect(rank('adequate')).toBeVisible();
  await selectTrack(page, 'standard');
  await page.locator('.masthead .violation summary').click();
  await page.check('#v-clause');
  await selectTrack(page, 'intern');
  await expect(rank('offender')).toBeVisible();
});
