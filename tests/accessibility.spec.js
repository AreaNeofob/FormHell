// Accessibility: automated axe scans of key states, plus checks for what axe can't see.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { open, std, mgt, leg, reach, selectTrack, hr } = require('./helpers');
const REF = require('./references.json');

// Animations (fade-ins, stamps) would otherwise be measured mid-fade, giving false contrast failures.
test.use({ reducedMotion: 'reduce' });

async function expectNoViolations(page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const summary = violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')})`);
  expect(summary).toEqual([]);
}

test.describe('axe finds no violations', () => {
  test.beforeEach(async ({ page }) => open(page));

  test('opening screen with the fine print opened', async ({ page }) => {
    await page.locator('.masthead .violation summary').click();
    await page.check('#v-clause');
    await expectNoViolations(page);
  });

  test('mid-game with a hint, a violation and feedback showing', async ({ page }) => {
    await std.r1(page);
    await page.locator('.room--temporal .hint-request').click();
    await page.locator('.room--temporal .violation summary').click();
    await page.check('#temporal-birth');
    await expectNoViolations(page);
  });

  test('standard ending with the case file', async ({ page }) => {
    await reach(page, 'approved');
    await page.locator('#approved .file-disposition').click();
    await expectNoViolations(page);
  });

  test('flawless ending with a claimed commendation', async ({ page }) => {
    await reach(page, 'oriented');
    await expectNoViolations(page);
    await page.locator('#oriented .claim-commendation').click();
    await expectNoViolations(page);
  });

  test('restore panel with accepted and rejected references', async ({ page }) => {
    await page.locator('#restore summary').click();
    await page.fill('#ref-oriented', 'IN1-0000');
    await page.fill('#ref-approved', REF.approved);
    await page.fill('#ref-legal', REF.legal);
    await expectNoViolations(page);
  });

  test('objectives with some met', async ({ page }) => {
    await page.locator('#restore summary').click();
    await page.fill('#ref-final', REF.final);
    await page.fill('#ref-approved', REF.approved);
    await page.locator('.objectives summary').click();
    await expectNoViolations(page);
  });

  test('HR track mid-game with the personnel file and a violation opened', async ({ page }) => {
    await selectTrack(page, 'hr');
    await hr.h1(page);
    await page.locator('#hr-file .violation summary').click();
    await page.check('#h-same');
    await expectNoViolations(page);
  });

  test('an opened violation in a room is readable on paper', async ({ page }) => {
    await selectTrack(page, 'intern');
    await page.fill('#i-title', 'intern');
    await page.check('#i-machine');
    await page.locator('#room-i3 .violation summary').click();
    await expectNoViolations(page);
  });

  test('HR alternative ending', async ({ page }) => {
    await reach(page, 'conflict');
    await expectNoViolations(page);
  });

  test('alternative ending', async ({ page }) => {
    await reach(page, 'perpetual');
    await expectNoViolations(page);
  });

  test('legal track mid-game with a violation opened', async ({ page }) => {
    await selectTrack(page, 'legal');
    await page.locator('#room-l1 .violation summary').click();
    await page.check('#l-nobody');
    await leg.l1(page); await leg.l2(page); await page.check('#lq-sweden');
    await expectNoViolations(page);
  });

  test('all tracks finished and the final disposition', async ({ page }) => {
    await reach(page, 'approved');
    await reach(page, 'severance');
    await reach(page, 'executed');
    await page.locator('#executed .file-disposition').click();
    await expectNoViolations(page);
  });

  test('withdrawn screen', async ({ page }) => {
    await reach(page, 'approved');
    await reach(page, 'severance');
    await reach(page, 'executed');
    await page.locator('.cancel').click();
    await expectNoViolations(page);
  });
});

test.describe('screen readers', () => {
  test.beforeEach(async ({ page }) => open(page));

  test('every room announces its feedback and stamps through a status region', async ({ page }) => {
    const rooms = await page.locator('.room').evaluateAll((els) => els.map((room) => ({
      id: room.id,
      regions: room.querySelectorAll('[role="status"]').length,
      outside: [...room.querySelectorAll('.feedback, .stamp')].filter((el) => !el.closest('[role="status"]')).length,
    })));
    expect(rooms.length).toBe(25);
    for (const r of rooms) expect(r, r.id).toEqual({ id: r.id, regions: 1, outside: 0 });
  });

  test('the clock and case file have readable text', async ({ page }) => {
    await expect(page.locator('#compliance .progress-clock .visually-hidden')).toHaveText('Time in system');
    await reach(page, 'approved');
    await page.locator('#approved .file-disposition').click();
    await expect(page.locator('.disp--assumed .disp-redacted .visually-hidden')).toHaveText('Not yet filed');
  });
});

test.describe('proceed links', () => {
  test.beforeEach(async ({ page }) => open(page));

  async function expectProceedTo(page, roomSelector, target) {
    const link = page.locator(`${roomSelector} .continue:visible`);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href', `#${target}`);
    await expect(page.locator(`#${target}`)).toBeVisible();
  }

  test('standard track: each solved room links to the next section', async ({ page }) => {
    const steps = [[std.r1, '#room-1', 'room-2'], [std.r2, '#room-2', 'room-3'], [std.r3, '#room-3', 'room-4'], [std.r4, '#room-4', 'room-5'], [std.r5, '#room-5', 'approved']];
    for (const [step, room, target] of steps) {
      await step(page);
      await expectProceedTo(page, room, target);
    }
  });

  test('management track: each solved room links to the next section', async ({ page }) => {
    await selectTrack(page, 'management');
    const steps = [[mgt.m1, '#room-m1', 'room-m2'], [mgt.m2, '#room-m2', 'room-m3'], [mgt.m3, '#room-m3', 'room-m4'], [mgt.m4, '#room-m4', 'room-m5'], [mgt.m5, '#room-m5', 'severance']];
    for (const [step, room, target] of steps) {
      await step(page);
      await expectProceedTo(page, room, target);
    }
  });

  test('legal track: each solved room links to the next section', async ({ page }) => {
    await selectTrack(page, 'legal');
    const steps = [[leg.l1, '#room-l1', 'room-l2'], [leg.l2, '#room-l2', 'room-l3'], [leg.l3, '#room-l3', 'room-l4'], [leg.l4, '#room-l4', 'room-l5'], [leg.l5, '#room-l5', 'executed']];
    for (const [step, room, target] of steps) {
      await step(page);
      await expectProceedTo(page, room, target);
    }
  });

  test('HR track: each solved room links to the next section', async ({ page }) => {
    await selectTrack(page, 'hr');
    const steps = [[hr.h1, '#room-h1', 'room-h2'], [hr.h2, '#room-h2', 'room-h3'], [hr.h3, '#room-h3', 'room-h4'], [hr.h4, '#room-h4', 'room-h5'], [hr.h5, '#room-h5', 'returned']];
    for (const [step, room, target] of steps) {
      await step(page);
      await expectProceedTo(page, room, target);
    }
  });

  test('alternative answers link to their ending', { tag: '@long' }, async ({ page }) => {
    test.slow(); // reaches eight endings
    for (const [ending, room] of [['perpetual', '#room-2'], ['escalation', '#room-3'], ['assumed', '#room-4'], ['neverhappened', '#room-m2'], ['selfmanaged', '#room-m3'], ['selfgoverning', '#room-l3'], ['clauseten', '#room-l4'], ['conflict', '#room-h4']]) {
      await reach(page, ending);
      await expectProceedTo(page, room, ending);
      await open(page);
    }
  });

  test('following a link moves the page to the next room', async ({ page }) => {
    await std.r1(page);
    await page.locator('#room-1 .continue').click();
    await expect(page).toHaveURL(/#room-2$/);
    await expect(page.locator('#room-2')).toBeInViewport();
  });
});

test('the red alert flashes no more than three times per second', ({}, testInfo) => {
  // WCAG 2.3.1 (Three Flashes): a flash is a rise and fall in brightness. Count the peaks in the keyframes.
  test.skip(testInfo.project.name !== 'chromium', 'source check, runs once');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const keyframes = html.match(/@keyframes redalert \{([^\n]*)\}/)[1];
  const stops = [...keyframes.matchAll(/(\d+)% \{ opacity: ([\d.]+); \}/g)].map((m) => ({ at: +m[1] / 100, opacity: +m[2] }));
  const duration = parseFloat(html.match(/animation: redalert ([\d.]+)s/)[1]);
  const peaks = stops.filter((s, i) => i > 0 && i < stops.length - 1 && s.opacity > stops[i - 1].opacity && s.opacity > stops[i + 1].opacity);
  // Peaks within any one second
  const worst = Math.max(...peaks.map((p) => peaks.filter((q) => q.at * duration >= p.at * duration && q.at * duration < p.at * duration + 1).length));
  expect(worst).toBeLessThanOrEqual(3);
});
