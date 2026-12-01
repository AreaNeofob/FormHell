// The final disposition (all three tracks finished) and the Cancel button.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, ENDINGS, reach } = require('./helpers');

const endingsOf = (track) => Object.keys(ENDINGS).filter((k) => ENDINGS[k].track === track);

test.beforeEach(async ({ page }) => open(page));

test('does not need the Intern track', async ({ page }) => {
  for (const e of ['approved', 'severance', 'executed']) await reach(page, e);
  await expect(page.locator('.finale')).toBeVisible();
  await expect(page.locator('#oriented')).toBeHidden();
});

test('the Intern track alone does not unlock it', async ({ page }) => {
  await reach(page, 'oriented');
  await reach(page, 'approved');
  await reach(page, 'severance');
  await expect(page.locator('.finale')).toBeHidden();
});

test('does not need the HR track, and HR alone does not unlock it', async ({ page }) => {
  await reach(page, 'returned');
  await reach(page, 'approved');
  await reach(page, 'severance');
  await expect(page.locator('.finale')).toBeHidden();
  await reach(page, 'executed');
  await expect(page.locator('.finale')).toBeVisible();
});

test('is hidden until all three tracks have an ending', async ({ page }) => {
  await reach(page, 'approved');
  await expect(page.locator('.finale')).toBeHidden();
  await reach(page, 'severance');
  await expect(page.locator('.finale')).toBeHidden();
  await reach(page, 'executed');
  await expect(page.locator('.finale')).toBeVisible();
});

// Every ending of each track, combined with the normal endings of the other two.
const combos = [];
for (const s of endingsOf('standard')) combos.push([s, 'severance', 'executed']);
for (const m of endingsOf('management').filter((m) => m !== 'severance')) combos.push(['approved', m, 'executed']);
for (const l of endingsOf('legal').filter((l) => l !== 'executed')) combos.push(['approved', 'severance', l]);
// Alternative endings on every track
combos.push(['perpetual', 'neverhappened', 'clauseten']);
combos.push(['assumed', 'selfmanaged', 'selfgoverning']);

for (const combo of combos) {
  test(`appears for ${combo.join(' + ')}`, async ({ page }) => {
    for (const e of combo) await reach(page, e);
    await expect(page.locator('.finale')).toBeVisible();
    for (const track of ['standard', 'management', 'legal']) {
      await selectTrack(page, track);
      await expect(page.locator('.finale')).toBeVisible();
    }
    const allAlternative = combo.every((e) => ENDINGS[e].alternative);
    await expect(page.locator('.finale-both-secret')).toBeVisible({ visible: allAlternative });
  });
}

test('hides again when a track is un-solved', async ({ page }) => {
  for (const e of ['approved', 'severance', 'executed']) await reach(page, e);
  await expect(page.locator('.finale')).toBeVisible();
  await page.uncheck('#l-c3');
  await expect(page.locator('.finale')).toBeHidden();
});

test('Cancel withdraws the application', async ({ page }) => {
  for (const e of ['approved', 'severance', 'executed']) await reach(page, e);
  await page.locator('.cancel').click();
  await expect(page.locator('.withdrawn')).toBeVisible();
  for (const sel of ['header.masthead', '#compliance', '#management', '#legal', '#intern', '.finale']) {
    await expect(page.locator(sel)).toBeHidden();
  }
  await expect(page.locator('.withdrawn a')).toHaveText('Begin again');
});
