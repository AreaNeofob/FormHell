// Case references: filed endings and claimed commendations show a reference that restores them on a later visit.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { open, reach, countIncrements, ENDINGS } = require('./helpers');
const REF = require('./references.json');

const TRACKS = ['intern', 'standard', 'management', 'legal', 'hr'];
const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.html'), 'utf8');

const filed = (page) => countIncrements(page, '.casefile .disp', 'filed');
const commended = (page) => countIncrements(page, '.casefile .comm', 'commended');

async function openPanel(page) {
  if (!(await page.locator('#restore details').getAttribute('open') !== null)) await page.locator('#restore summary').click();
}

async function restore(page, id, value) {
  await openPanel(page);
  await page.fill(`#ref-${id}`, value);
  await page.locator(`#ref-${id}`).blur();
}

test.beforeEach(async ({ page }) => open(page));

test('every ending and track has a unique reference, shown on its stamps and in the case file', async ({ page }) => {
  expect(Object.keys(REF).sort()).toEqual([...Object.keys(ENDINGS), ...TRACKS, 'final', 'violations', 'par'].sort());
  expect(new Set(Object.values(REF)).size).toBe(22);
  expect(new Set(Object.values(REF).map((r) => r.split('-')[1])).size).toBe(22);
  for (const ref of Object.values(REF)) expect(ref).toMatch(/^((IN|ST|MG|LG|HR)[1-4C]|FIN|VIO|PAR)-[A-Z0-9]{4}$/);
  for (const ending of Object.keys(ENDINGS)) {
    await expect(page.locator(`#${ending} .filed-note .ref-code`)).toHaveText(REF[ending]);
    await expect(page.locator(`.disp--${ending} .disp-name .ref-code`)).toHaveText(REF[ending]);
    const track = ENDINGS[ending].track;
    await expect(page.locator(`#${ending} .claimed-note .ref-code`)).toHaveText(REF[track]);
  }
  for (const track of TRACKS) await expect(page.locator(`.comm--${track} .comm-yes .ref-code`)).toHaveText(REF[track]);
  // Restore fields: one per reference, and empty fields don't count as restored
  expect(html.match(/<input id="ref-/g).length).toBe(22);
  for (const m of html.matchAll(/<input id="ref-[^>]*>/g)) expect(m[0]).toContain(' required ');
});

test('filing an ending shows its reference', async ({ page }) => {
  await reach(page, 'oriented');
  await page.locator('#oriented .file-disposition').click();
  await expect(page.locator('#oriented .filed-note')).toContainText(REF.oriented);
  await page.locator('#oriented .claim-commendation').click();
  await expect(page.locator('#oriented .claimed-note')).toContainText(REF.intern);
  await expect(page.locator('.disp--oriented .ref-code')).toBeVisible();
});

test('the case file stays hidden until a reference is accepted', async ({ page }) => {
  await openPanel(page);
  await restore(page, 'approved', 'ST1-0000');
  await expect(page.locator('.casefile')).toBeHidden();
  await restore(page, 'approved', REF.approved);
  await expect(page.locator('.casefile')).toBeVisible();
  await expect(page.locator('.disp--approved .disp-name')).toBeVisible();
  await expect(page.locator('.disp--approved .disp-redacted')).toBeHidden();
  expect(await filed(page)).toBe(1);
});

test('references are accepted with or without the code, in any letter case, with a hyphen or space', async ({ page }) => {
  const [slot, code] = REF.severance.split('-');
  await openPanel(page);
  for (const value of [REF.severance, REF.severance.toLowerCase(), `${slot} ${code}`, `${slot}${code}`, code.toLowerCase()]) {
    await page.fill('#ref-severance', value);
    await expect(page.locator('#ref-severance')).toHaveJSProperty('validity.valid', true);
  }
  for (const value of [REF.selfmanaged, `${slot}-`, `${code}X`, `MG2-${code}`]) {
    await page.fill('#ref-severance', value);
    await expect(page.locator('#ref-severance')).toHaveJSProperty('validity.valid', false);
  }
});

test('a wrong reference says so only after leaving the field', async ({ page }) => {
  await openPanel(page);
  const row = page.locator('.ref-row:has(#ref-hired)');
  await page.fill('#ref-hired', 'IN2-0000');
  await expect(row.locator('.ref-bad')).toBeHidden();
  await page.locator('#ref-hired').blur();
  await expect(row.locator('.ref-bad')).toBeVisible();
  await page.fill('#ref-hired', REF.hired);
  await expect(row.locator('.ref-ok')).toBeVisible();
  await expect(row.locator('.ref-bad')).toBeHidden();
});

test('all references restore the complete case file', async ({ page }) => {
  await openPanel(page);
  for (const [id, ref] of Object.entries(REF)) await restore(page, id, ref);
  expect(await filed(page)).toBe(14);
  expect(await commended(page)).toBe(5);
  await expect(page.locator('.casefile-complete')).toBeVisible();
  await expect(page.locator('.commendations-complete')).toBeVisible();
});

test('objective references do not open the case file', async ({ page }) => {
  await restore(page, 'final', REF.final);
  await restore(page, 'violations', REF.violations);
  await expect(page.locator('.casefile')).toBeHidden();
});

test('a restored commendation shows in the case file', async ({ page }) => {
  await restore(page, 'management', REF.management);
  await expect(page.locator('.comm--management .comm-yes')).toBeVisible();
  await expect(page.locator('.comm--management .comm-no')).toBeHidden();
  await expect(page.locator('.comm--legal .comm-no')).toBeVisible();
  expect(await commended(page)).toBe(1);
});

test('an ending both filed and restored counts once', async ({ page }) => {
  await reach(page, 'approved');
  await page.locator('#approved .file-disposition').click();
  await restore(page, 'approved', REF.approved);
  await restore(page, 'assumed', REF.assumed);
  expect(await filed(page)).toBe(2);
});

test('restoring does not finish a track or unlock the final disposition', async ({ page }) => {
  for (const [id, ref] of Object.entries(REF)) await restore(page, id, ref);
  await expect(page.locator('#final')).toBeHidden();
  for (const ending of Object.keys(ENDINGS)) await expect(page.locator(`#${ending}`)).toBeHidden();
});
