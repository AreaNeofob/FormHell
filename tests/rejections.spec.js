// Rejected submissions in every track's choice rooms (Legal has its own tests in legal.spec.js).
const { test, expect } = require('@playwright/test');
const { open, selectTrack, std, mgt, int, reach, countIncrements } = require('./helpers');

const ROOMS = [
  // track, room, steps to reach it, wrong options, correct answer, alternative answer, its ending
  { track: 'standard', room: '#room-2', before: [std.r1], wrong: ['temporal-birth'], correct: 'temporal-before', alt: 'temporal-immediately', ending: 'perpetual', next: '#room-3' },
  { track: 'standard', room: '#room-3', before: [std.r1, std.r2], wrong: ['contact-family', 'contact-authorities'], correct: 'contact-emergency', alt: 'contact-myself', ending: 'escalation', next: '#room-4' },
  { track: 'management', room: '#room-m2', before: [mgt.m1], wrong: ['q1', 'q2', 'q3', 'q4'], correct: 'q5', alt: 'q0', ending: 'neverhappened', next: '#room-m3' },
  { track: 'management', room: '#room-m3', before: [mgt.m1, mgt.m2], wrong: ['m-delegate-hr', 'm-delegate-manager'], correct: 'm-delegate-replacement', alt: 'm-delegate-self', ending: 'selfmanaged', next: '#room-m4' },
  { track: 'intern', room: '#room-i2', before: [int.i1], wrong: ['i-manager', 'i-self', 'i-interns'], correct: 'i-machine', alt: null, next: '#room-i3' },
  { track: 'intern', room: '#room-i4', before: [int.i1, int.i2, int.i3], wrong: ['i-yes'], correct: 'i-notyet', alt: 'i-stopped', ending: 'hired', next: '#room-i5' },
];
const MAIN = { standard: '#compliance', management: '#management', intern: '#intern' };

test.beforeEach(async ({ page }) => open(page));

for (const r of ROOMS) {
  const rejected = (page) => countIncrements(page, `${MAIN[r.track]} .rejectable`, 'rejected');

  test(`${r.room}: wrong answers are stamped, permanent and counted`, async ({ page }) => {
    await selectTrack(page, r.track);
    for (const step of r.before) await step(page);
    for (const id of r.wrong) {
      await page.locator(`label:has(#${id})`).click();
      await expect(page.locator(`#${id}`)).toBeChecked();
      await expect(page.locator(`label:has(#${id})`)).toHaveCSS('pointer-events', 'none');
      await page.focus(`#${id}`);
      await page.keyboard.press('Space');
      await expect(page.locator(`#${id}`)).toBeChecked();
      await expect(page.locator(r.next)).toBeHidden();
    }
    expect(await rejected(page)).toBe(r.wrong.length);
    await expect(page.locator(`${r.room} .feedback--bad:visible`)).not.toHaveCount(0);
    // The right answer solves the room; the rejections stay on file, their messages go
    await page.check(`#${r.correct}`);
    await expect(page.locator(r.next)).toBeVisible();
    await expect(page.locator(`${r.room} .feedback--bad:visible`)).toHaveCount(0);
    for (const id of r.wrong) await expect(page.locator(`#${id}`)).toBeChecked();
    expect(await rejected(page)).toBe(r.wrong.length);
  });

  if (r.alt) test(`${r.room}: the alternative answer is free and can be taken back either way`, async ({ page }) => {
    await selectTrack(page, r.track);
    for (const step of r.before) await step(page);
    await page.check(`#${r.alt}`);
    await expect(page.locator(`#${r.ending}`)).toBeVisible();
    await page.uncheck(`#${r.alt}`);
    await expect(page.locator(`#${r.ending}`)).toBeHidden();
    await page.check(`#${r.correct}`);
    await expect(page.locator(r.next)).toBeVisible();
    await page.check(`#${r.alt}`); // overrides the correct answer while ticked
    await expect(page.locator(`#${r.ending}`)).toBeVisible();
    await expect(page.locator(r.next)).toBeHidden();
    await page.uncheck(`#${r.alt}`);
    await expect(page.locator(r.next)).toBeVisible();
    expect(await rejected(page)).toBe(0);
  });
}

test('a rejection costs the standard Exemplary rating', async ({ page }) => {
  await std.r1(page);
  await page.check('#temporal-birth');
  await reach(page, 'approved');
  await expect(page.locator('#approved .rank--exemplary')).toBeHidden();
  await expect(page.locator('#approved .rank--adequate')).toBeVisible();
});

test('a rejection costs the management Exemplary rating', async ({ page }) => {
  await selectTrack(page, 'management');
  await mgt.m1(page);
  await page.check('#q3');
  await reach(page, 'severance');
  await expect(page.locator('#severance .rank--exemplary')).toBeHidden();
  await expect(page.locator('#severance .rank--adequate')).toBeVisible();
});

test('rejections in a hidden track are not counted', async ({ page }) => {
  await std.r1(page);
  await page.check('#temporal-birth');
  expect(await countIncrements(page, '.rejectable', 'rejected')).toBe(1);
  await selectTrack(page, 'management');
  expect(await countIncrements(page, '.rejectable', 'rejected')).toBe(0);
});
