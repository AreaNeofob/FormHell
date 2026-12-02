// Management track: route, wrong answers, and the input rules learned the hard way.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, mgt, countIncrements } = require('./helpers');

test.beforeEach(async ({ page }) => { await open(page); await selectTrack(page, 'management'); });

test('rooms unlock in order and the ending appears', async ({ page }) => {
  const rooms = ['.room--headcount', '.room--budget', '.room--delegation', '.room--effective', '.room--code'];
  for (const r of rooms.slice(1)) await expect(page.locator(r)).toBeHidden();
  const steps = [mgt.m1, mgt.m2, mgt.m3, mgt.m4, mgt.m5];
  for (let i = 0; i < steps.length; i++) {
    await steps[i](page);
    await expect(page.locator(`${rooms[i]} .stamp:not(.stamp--secret)`)).toBeVisible();
    expect(await countIncrements(page, '#management .steps .step', 'resolved')).toBe(i + 1);
    if (i + 1 < rooms.length) await expect(page.locator(rooms[i + 1])).toBeVisible();
  }
  await expect(page.locator('#severance')).toBeVisible();
  await expect(page.locator('#management .ending:visible')).toHaveCount(1);
});

test('M1 accepts 3 or three, rejects others', async ({ page }) => {
  for (const v of ['4', '33', 'two']) {
    await page.fill('#m-headcount', v);
    await expect(page.locator('.room--headcount .feedback--bad:visible')).not.toHaveCount(0);
    await expect(page.locator('.room--budget')).toBeHidden();
  }
  for (const v of ['3', 'three', 'THREE']) {
    await page.fill('#m-headcount', v);
    await expect(page.locator('.room--budget')).toBeVisible();
  }
});

test('M1 and M4 cannot be solved with arrow keys', async ({ page }) => {
  await page.focus('#m-headcount');
  await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowDown');
  await expect(page.locator('#m-headcount')).toHaveValue('');
  await mgt.m1(page); await mgt.m2(page); await mgt.m3(page);
  await page.focus('#m-effective');
  await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowDown');
  await expect(page.locator('#m-effective')).toHaveValue('');
});

test('M2 wrong quarters', async ({ page }) => {
  await mgt.m1(page);
  for (const q of ['q1', 'q2', 'q3', 'q4']) {
    await page.check(`#${q}`);
    await expect(page.locator('.room--budget .feedback--bad:visible')).not.toHaveCount(0);
    await expect(page.locator('.room--delegation')).toBeHidden();
  }
});

test('M3 upward delegation is rejected', async ({ page }) => {
  await mgt.m1(page); await mgt.m2(page);
  for (const id of ['m-delegate-hr', 'm-delegate-manager']) {
    await page.check(`#${id}`);
    await expect(page.locator('.room--delegation .feedback--bad:visible')).not.toHaveCount(0);
    await expect(page.locator('.room--effective')).toBeHidden();
  }
});

test('M4 accepts the common date formats and nothing else', async ({ page }) => {
  await mgt.m1(page); await mgt.m2(page); await mgt.m3(page);
  const valid = () => page.locator('#m-effective').evaluate((e) => e.validity.valid);
  for (const v of ['1996-08-21', '19960821', '21/08/1996', '21/8/1996', '21.08.1996', '21-08-1996', '08/21/1996', '21 August 1996', '21 aug 1996', 'August 21, 1996', 'aug 21 1996']) {
    await page.fill('#m-effective', v);
    expect(await valid(), v).toBe(true);
  }
  for (const v of ['1996-08-22', '1996', '21/08/96', 'Before', '21 08 1996']) {
    await page.fill('#m-effective', v);
    expect(await valid(), v).toBe(false);
    await expect(page.locator('.room--effective .feedback--bad:visible')).not.toHaveCount(0);
  }
});

test('M5 rejects a wrong code', async ({ page }) => {
  await mgt.m1(page); await mgt.m2(page); await mgt.m3(page); await mgt.m4(page);
  await page.fill('#m-code', '3-Q4-1996-REPLACEMENT');
  await expect(page.locator('.room--code .feedback--bad:visible')).not.toHaveCount(0);
  await expect(page.locator('#severance')).toBeHidden();
  await page.fill('#m-code', '3-q5-1996-replacement');
  await expect(page.locator('#severance')).toBeVisible();
});

test('un-solving an earlier room hides everything after it', async ({ page }) => {
  for (const s of [mgt.m1, mgt.m2, mgt.m3, mgt.m4, mgt.m5]) await s(page);
  await page.fill('#m-headcount', '4');
  for (const r of ['.room--budget', '.room--delegation', '.room--effective', '.room--code', '#severance']) {
    await expect(page.locator(r)).toBeHidden();
  }
});
