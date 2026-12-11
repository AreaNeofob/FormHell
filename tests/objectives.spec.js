// Departmental objectives on the opening screen, their references, and restoring them.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, reach, countIncrements, ENDINGS, MAIN } = require('./helpers');
const REF = require('./references.json');

const TRACK_OF_MAIN = Object.fromEntries(Object.entries(MAIN).map(([track, main]) => [main.slice(1), track]));
const met = (page) => countIncrements(page, '.objectives .obj', 'objectives');
const objective = (page, name) => page.locator(`.obj--${name}`);

async function openObjectives(page) {
  if ((await page.locator('.objectives').getAttribute('open')) === null) await page.locator('.objectives summary').click();
}

async function openRestore(page) {
  if ((await page.locator('#restore details').getAttribute('open')) === null) await page.locator('#restore summary').click();
}

async function restore(page, id, value) {
  await openRestore(page);
  await page.fill(`#ref-${id}`, value);
}

async function expectMet(page, name, yes) {
  // "Met" / "Not met" are screen-reader text, so check what is displayed rather than what has a size
  const [shown, hidden] = yes ? ['.obj-yes', '.obj-no'] : ['.obj-no', '.obj-yes'];
  await expect(objective(page, name).locator(shown)).not.toHaveCSS('display', 'none');
  await expect(objective(page, name).locator(hidden)).toHaveCSS('display', 'none');
}

// Confess every violation the way a player would: open the room's track, open the fine print, tick it.
async function confessAll(page) {
  for (const ending of ['approved', 'severance', 'executed', 'oriented', 'returned']) await reach(page, ending);
  const ids = await page.locator('.violation input').evaluateAll((els) => els.map((e) => ({ id: e.id, main: e.closest('main')?.id })));
  expect(ids.length).toBe(11);
  for (const { id, main } of ids) {
    if (main) await selectTrack(page, TRACK_OF_MAIN[main]);
    await page.locator(`.violation:has(#${id}) summary`).click();
    await page.check(`#${id}`);
  }
}

test.beforeEach(async ({ page }) => open(page));

test('five objectives, none met at the start', async ({ page }) => {
  await openObjectives(page);
  await expect(page.locator('.objectives .obj')).toHaveCount(5);
  expect(await met(page)).toBe(0);
  for (const name of ['final', 'filed', 'commended', 'violations', 'par']) await expectMet(page, name, false);
  await expect(page.locator('.objectives-count')).toBeVisible();
  await expect(page.locator('.objectives-complete')).toBeHidden();
});

test('confessing every violation meets the objective and hands out its reference', { tag: '@long' }, async ({ page }) => {
  test.slow();
  await confessAll(page);
  // The last confession's note shows the reference
  await expect(page.locator('.violation-last:visible')).not.toHaveCount(0);
  await expect(page.locator('.violation-last:visible').first()).toContainText(REF.violations);
  await openObjectives(page);
  await expectMet(page, 'violations', true);
  await expect(objective(page, 'violations').locator('.obj-ref')).toHaveText(REF.violations);
  expect(await met(page)).toBe(3); // the three main endings, reached quickly, also meet the final and regulation-time objectives
});

test('one violation short is not enough', async ({ page }) => {
  await page.locator('.masthead .violation summary').click();
  await page.check('#v-clause');
  await expect(page.locator('.violation-last:visible')).toHaveCount(0);
  await openObjectives(page);
  await expectMet(page, 'violations', false);
});

test('reaching the final disposition meets the objective and shows its reference', { tag: '@long' }, async ({ page }) => {
  test.slow();
  for (const ending of ['approved', 'severance', 'executed']) await reach(page, ending);
  await expect(page.locator('#final .finale-ref .ref-code')).toHaveText(REF.final);
  await openObjectives(page);
  await expectMet(page, 'final', true);
  await expect(objective(page, 'final').locator('.obj-ref')).toHaveText(REF.final);
});

test('objective references restore their objectives without unlocking anything', async ({ page }) => {
  await restore(page, 'final', REF.final);
  await restore(page, 'violations', REF.violations);
  await openObjectives(page);
  await expectMet(page, 'final', true);
  await expectMet(page, 'violations', true);
  expect(await met(page)).toBe(2);
  await expect(page.locator('#final')).toBeHidden();
  await expect(page.locator('.violation-last:visible')).toHaveCount(0);
});

test('filing and commendation objectives follow the case file, references included', async ({ page }) => {
  for (const id of Object.keys(ENDINGS)) await restore(page, id, REF[id]);
  await openObjectives(page);
  await expectMet(page, 'filed', true);
  await expectMet(page, 'commended', false);
  for (const id of ['intern', 'standard', 'management', 'legal']) await restore(page, id, REF[id]);
  await expectMet(page, 'commended', false);
  await restore(page, 'hr', REF.hr);
  await expectMet(page, 'commended', true);
});

test('all references meet every objective', async ({ page }) => {
  for (const [id, ref] of Object.entries(REF)) await restore(page, id, ref);
  await openObjectives(page);
  expect(await met(page)).toBe(5);
  await expect(page.locator('.objectives-complete')).toBeVisible();
});
