// All seven endings, the alternative dispositions, and the case file.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, std, ENDINGS, MAIN, reach, countIncrements } = require('./helpers');

test.beforeEach(async ({ page }) => open(page));

for (const [id, e] of Object.entries(ENDINGS)) {
  test(`ending: ${id}`, async ({ page }) => {
    await reach(page, id);
    const main = MAIN[e.track];
    await expect(page.locator(`${main} .ending:visible`)).toHaveCount(1);
    // Alternative endings turn the rail red and replace the rest of the track.
    await expect(page.locator(`${main} .progress-label--secret`)).toBeVisible({ visible: e.alternative });
    await expect(page.locator(`${main} .progress-label--standard`)).toBeVisible({ visible: !e.alternative });
    expect(await countIncrements(page, `${main} .steps .step`, 'resolved')).toBe(5);
    await expect(page.locator(`#${id} .scorecard dt:text-is('Alternative disposition') + dd`)).toHaveText(e.alternative ? 'Claimed' : 'Unclaimed');
  });
}

test('alternative answers show a red stamp, not a wrong-answer message', async ({ page }) => {
  await std.r1(page);
  await page.check('#temporal-immediately');
  await expect(page.locator('.room--temporal .stamp--secret')).toBeVisible();
  await expect(page.locator('.room--temporal .feedback--secret')).toBeVisible();
  await expect(page.locator('.room--temporal .feedback--bad:visible')).toHaveCount(0);
  await expect(page.locator('.room--emergency')).toBeHidden();
});

test('Q0 is an alternative, not a wrong quarter', async ({ page }) => {
  await reach(page, 'neverhappened');
  await expect(page.locator('.room--budget .feedback--bad:visible')).toHaveCount(0);
  await expect(page.locator('.room--budget .stamp--secret')).toBeVisible();
  await expect(page.locator('.room--delegation')).toBeHidden();
});

test('amending an alternative answer resumes the normal route', async ({ page }) => {
  await reach(page, 'perpetual');
  await page.uncheck('#temporal-immediately');
  await std.r2(page);
  await expect(page.locator('#perpetual')).toBeHidden();
  await expect(page.locator('.room--emergency')).toBeVisible();
  await expect(page.locator('#compliance .progress-label--standard')).toBeVisible();
});

test('the case file lists tracks in the same order as the opening screen', async ({ page }) => {
  const cards = await page.locator('.track-option strong').allTextContents();
  const cardOrder = cards.map((t) => t.split(' ')[0]); // "Intern track" -> "Intern", "Standard escape" -> "Standard"
  const listed = await page.locator('.casefile .disp .disp-track').allTextContents();
  const caseOrder = listed.filter((t, i) => listed.indexOf(t) === i);
  expect(caseOrder).toEqual(cardOrder);
  // Each track's entries are grouped together
  expect(listed.join(',')).toBe(caseOrder.flatMap((t) => listed.filter((x) => x === t)).join(','));
});

test.describe('case file', () => {
  const filedCount = (page) => countIncrements(page, '.casefile .disp', 'filed');

  test('is hidden until something is filed', async ({ page }) => {
    await reach(page, 'approved');
    await expect(page.locator('.casefile')).toBeHidden();
    await page.locator('#approved .file-disposition').click();
    await expect(page.locator('#approved .filed-note')).toBeVisible();
    await expect(page.locator('#approved .file-disposition')).toBeHidden();
    await expect(page.locator('.casefile')).toBeVisible();
  });

  test('redacts unfiled dispositions and counts filed ones', async ({ page }) => {
    await reach(page, 'perpetual');
    await page.locator('#perpetual .file-disposition').click();
    await expect(page.locator('.disp--perpetual .disp-name')).toBeVisible();
    await expect(page.locator('.disp--perpetual .disp-redacted')).toBeHidden();
    await expect(page.locator('.disp-name:visible')).toHaveCount(1);
    await expect(page.locator('.disp-redacted:visible')).toHaveCount(13);
    expect(await filedCount(page)).toBe(1);
  });

  test('keeps filed dispositions after answers are amended', async ({ page }) => {
    await reach(page, 'perpetual');
    await page.locator('#perpetual .file-disposition').click();
    await page.uncheck('#temporal-immediately');
    await std.r2(page);
    await expect(page.locator('#perpetual')).toBeHidden();
    await expect(page.locator('#file-perpetual')).toBeChecked();
    await expect(page.locator('.disp--perpetual .disp-name')).toBeVisible();
    expect(await filedCount(page)).toBe(1);
  });

  test('is complete when all fourteen are filed', { tag: '@long' }, async ({ page }) => {
    test.slow(); // plays through every ending
    const order = ['perpetual', 'escalation', 'assumed', 'approved', 'neverhappened', 'selfmanaged', 'severance', 'selfgoverning', 'clauseten', 'executed', 'hired', 'oriented', 'conflict', 'returned'];
    for (const id of order) {
      await reach(page, id);
      await page.locator(`#${id} .file-disposition`).click();
      if (id === 'perpetual') { await page.uncheck('#temporal-immediately'); await std.r2(page); }
      if (id === 'escalation') { await page.uncheck('#contact-myself'); await std.r3(page); }
      if (id === 'assumed') for (const c of ['read', 'understand', 'agree', 'waive']) await page.uncheck(`#${c}`);
      if (id === 'neverhappened') { await page.uncheck('#q0'); await page.check('#q5'); }
      if (id === 'selfmanaged') await page.uncheck('#m-delegate-self');
      if (id === 'selfgoverning') { await page.uncheck('#lq-none'); await page.check('#lq-schedule'); }
      if (id === 'clauseten') await page.uncheck('#l-you');
      if (id === 'hired') await page.uncheck('#i-stopped');
      if (id === 'conflict') await page.uncheck('#h-conflict');
    }
    expect(await filedCount(page)).toBe(14);
    await expect(page.locator('.casefile-complete')).toBeVisible();
    await expect(page.locator('.disp-redacted:visible')).toHaveCount(0);
  });
});
