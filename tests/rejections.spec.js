// Rejected submissions in every track's choice rooms (Legal has its own tests in legal.spec.js).
const { test, expect } = require('@playwright/test');
const { open, selectTrack, std, mgt, int, hr, reach, countIncrements } = require('./helpers');

const ROOMS = [
  // track, room, steps to reach it, wrong options, correct answer, alternative answer, its ending
  { track: 'standard', room: '#room-2', before: [std.r1], wrong: ['temporal-birth', 'temporal-fiscal', 'temporal-tomorrow'], correct: 'temporal-before', alt: 'temporal-immediately', ending: 'perpetual', next: '#room-3' },
  { track: 'standard', room: '#room-3', before: [std.r1, std.r2], wrong: ['contact-family', 'contact-authorities', 'contact-manager', 'contact-hr'], correct: 'contact-emergency', alt: 'contact-myself', ending: 'escalation', next: '#room-4' },
  { track: 'management', room: '#room-m2', before: [mgt.m1], wrong: ['q1', 'q2', 'q3', 'q4'], correct: 'q5', alt: 'q0', ending: 'neverhappened', next: '#room-m3' },
  { track: 'management', room: '#room-m3', before: [mgt.m1, mgt.m2], wrong: ['m-delegate-hr', 'm-delegate-manager', 'm-delegate-legal', 'm-delegate-previous'], correct: 'm-delegate-replacement', alt: 'm-delegate-self', ending: 'selfmanaged', next: '#room-m4' },
  { track: 'intern', room: '#room-i2', before: [int.i1], wrong: ['i-manager', 'i-self', 'i-interns', 'i-newest', 'i-hr'], correct: 'i-machine', alt: null, next: '#room-i3' },
  { track: 'hr', room: '#room-h2', before: [hr.h1], wrong: ['h-zero', 'h-thirty', 'h-since', 'h-same', 'h-na'], correct: 'h-longer', alt: null, next: '#room-h3' },
  { track: 'hr', room: '#room-h4', before: [hr.h1, hr.h2, hr.h3], wrong: ['h-approve', 'h-deny', 'h-linemanager', 'h-escalate', 'h-defer'], correct: 'h-return', alt: 'h-conflict', ending: 'conflict', next: '#room-h5' },
  { track: 'intern', room: '#room-i4', before: [int.i1, int.i2, int.i3], wrong: ['i-yes', 'i-dayone', 'i-never'], correct: 'i-notyet', alt: 'i-stopped', ending: 'hired', next: '#room-i5' },
];
const MAIN = { standard: '#compliance', management: '#management', intern: '#intern', hr: '#hr' };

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

test('every option in a single-answer room looks the same, so the alternative does not stand out', async ({ page }) => {
  const looks = await page.evaluate(() => [...document.querySelectorAll('.choice-set--single input')].map((i) => {
    const c = getComputedStyle(i);
    return [c.appearance, c.width, c.height, c.borderRadius].join(' ');
  }));
  expect(looks.length).toBeGreaterThan(40);
  expect(new Set(looks).size).toBe(1);
});

test('single-answer rooms have at least five options, and the answer is not always last', async ({ page }) => {
  const rooms = await page.evaluate(() => [...document.querySelectorAll('.choice-set--single')].map((set) => {
    const inputs = [...set.querySelectorAll('input')];
    const last = inputs[inputs.length - 1];
    return { n: inputs.length, lastIsAnswer: !last.closest('.rejectable') && last.type === 'radio' };
  }));
  expect(rooms.length).toBe(10);
  for (const r of rooms) expect(r.n).toBeGreaterThanOrEqual(5);
  expect(rooms.filter((r) => r.lastIsAnswer)).toEqual([]);
});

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
