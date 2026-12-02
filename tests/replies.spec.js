// Every wrong option in a choice room has its own reply (the "easter eggs"). Text rooms can't do this:
// CSS only knows whether a text box is valid, not which wrong text was typed.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, std, mgt, leg, int, hr } = require('./helpers');

// Single-choice rooms: wrong options are rejected submissions and stay on file, so their replies add up.
const SINGLE = [
  { track: 'standard', room: '#room-2', before: [std.r1], wrong: ['temporal-birth', 'temporal-fiscal', 'temporal-tomorrow'] },
  { track: 'standard', room: '#room-3', before: [std.r1, std.r2], wrong: ['contact-family', 'contact-authorities', 'contact-manager', 'contact-hr'] },
  { track: 'management', room: '#room-m2', before: [mgt.m1], wrong: ['q1', 'q2', 'q3', 'q4'] },
  { track: 'management', room: '#room-m3', before: [mgt.m1, mgt.m2], wrong: ['m-delegate-hr', 'm-delegate-legal', 'm-delegate-manager', 'm-delegate-previous'] },
  { track: 'legal', room: '#room-l1', before: [], wrong: ['l-company', 'l-both', 'l-nobody', 'l-signsfirst', 'l-schedules'] },
  { track: 'legal', room: '#room-l3', before: [leg.l1, leg.l2], wrong: ['lq-form', 'lq-sweden', 'lq-department', 'lq-international'] },
  { track: 'intern', room: '#room-i2', before: [int.i1], wrong: ['i-manager', 'i-newest', 'i-self', 'i-interns', 'i-hr'] },
  { track: 'intern', room: '#room-i4', before: [int.i1, int.i2, int.i3], wrong: ['i-yes', 'i-dayone', 'i-never'] },
  { track: 'hr', room: '#room-h2', before: [hr.h1], wrong: ['h-zero', 'h-thirty', 'h-since', 'h-same', 'h-na'] },
  { track: 'hr', room: '#room-h4', before: [hr.h1, hr.h2, hr.h3], wrong: ['h-approve', 'h-deny', 'h-linemanager', 'h-escalate', 'h-defer'] },
];

// Checkbox rooms: forbidden boxes get a reply while ticked.
const CHECKS = [
  { track: 'standard', room: '#room-4', before: [std.r1, std.r2, std.r3], forbidden: ['read', 'understand', 'agree', 'waive'] },
  { track: 'legal', room: '#room-l4', before: [leg.l1, leg.l2, leg.l3], forbidden: ['l-c5', 'l-c15'] },
  { track: 'intern', room: '#room-i3', before: [int.i1, int.i2], forbidden: ['i-tag-name', 'i-tag-salary'] },
  { track: 'hr', room: '#room-h3', before: [hr.h1, hr.h2], forbidden: ['h-notify-family', 'h-notify-authorities', 'h-notify-terms', 'h-notify-applicant', 'h-notify-manager'] },
];

const visibleReplies = (page, room) => page.locator(`${room} .feedback--bad:visible`).allTextContents();

test.beforeEach(async ({ page }) => open(page));

for (const r of SINGLE) {
  test(`${r.room}: each wrong answer gets its own reply`, async ({ page }) => {
    await selectTrack(page, r.track);
    for (const step of r.before) await step(page);
    await expect(page.locator(`${r.room} .feedback--bad:visible`)).toHaveCount(0);
    const seen = [];
    for (const id of r.wrong) {
      await page.locator(`label:has(#${id})`).click();
      await expect(page.locator(`${r.room} .feedback--bad:visible`)).toHaveCount(seen.length + 1);
      const replies = await visibleReplies(page, r.room);
      const reply = replies.find((t) => !seen.includes(t));
      expect(reply, `${id} has a reply of its own`).toBeTruthy();
      seen.push(reply);
    }
  });
}

for (const r of CHECKS) {
  test(`${r.room}: each forbidden box gets its own reply while ticked`, async ({ page }) => {
    await selectTrack(page, r.track);
    for (const step of r.before) await step(page);
    const seen = new Set();
    for (const id of r.forbidden) {
      await page.check(`#${id}`);
      await expect(page.locator(`${r.room} .feedback--bad:visible`)).toHaveCount(1);
      seen.add((await visibleReplies(page, r.room))[0]);
      await page.uncheck(`#${id}`);
      await expect(page.locator(`${r.room} .feedback--bad:visible`)).toHaveCount(0);
    }
    expect(seen.size).toBe(r.forbidden.length);
  });
}
