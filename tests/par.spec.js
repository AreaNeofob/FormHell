// Regulation (par) times: per-track timers, the scorecard verdict, and the regulation-time objective.
const { test, expect } = require('@playwright/test');
const { open, selectTrack, reach } = require('./helpers');
const REF = require('./references.json');
const PAR = require('./par-times.json'); // minutes per track

const SHORT = { intern: 'int', standard: 'std', management: 'mgt', legal: 'leg', hr: 'hr' };
const NORMAL = { intern: 'oriented', standard: 'approved', management: 'severance', legal: 'executed', hr: 'returned' };

// Set a track timer (both its animations) to `ms`. Works while paused, which is how an ending leaves it.
function setTrackTime(page, track, ms) {
  return page.evaluate(([name, t]) => document.body.getAnimations()
    .filter((a) => a.animationName.startsWith(`track-${name}-`)).forEach((a) => { a.currentTime = t; }), [SHORT[track], ms]);
}

function playStates(page) {
  return page.evaluate(() => Object.fromEntries(document.body.getAnimations()
    .filter((a) => a.animationName.startsWith('track-')).map((a) => [a.animationName, a.playState])));
}

function trackMinutes(page, track) {
  return page.evaluate((name) => parseInt(getComputedStyle(document.body).getPropertyValue(`--${name}-m`), 10), SHORT[track]);
}

async function expectVerdict(page, ending, verdict) {
  for (const v of ['yes', 'no', 'na']) {
    await expect(page.locator(`#${ending} .par-${v}`)).toBeVisible({ visible: v === verdict });
  }
}

test.beforeEach(async ({ page }) => open(page));

test('only the selected track\'s timer runs, and an ending pauses it', async ({ page }) => {
  let states = await playStates(page);
  expect(states['track-std-m']).toBe('running');
  expect(states['track-mgt-m']).toBe('paused');
  expect(states['track-int-m']).toBe('paused');
  await selectTrack(page, 'management');
  states = await playStates(page);
  expect(states['track-std-m']).toBe('paused');
  expect(states['track-mgt-m']).toBe('running');
  expect(states['track-mgt-s']).toBe('running');
  await reach(page, 'severance');
  expect(Object.values(await playStates(page)).every((s) => s === 'paused')).toBe(true);
});

// Times are set before the ending is reached, as in real play: a track's timer is paused while its
// ending shows. (Firefox doesn't re-check a style query when an animated value changes under an
// ending that is already displayed, so changing the time afterwards wouldn't be a fair test.)
async function finishAt(page, track, ms) {
  await selectTrack(page, track);
  await setTrackTime(page, track, ms);
  await reach(page, NORMAL[track]);
}

for (const track of Object.keys(PAR)) {
  test(`${track}: within regulation time just under ${PAR[track]} minutes`, async ({ page }) => {
    const ending = NORMAL[track];
    await expect(page.locator(`#${ending} dt:text-is("Regulation time (${String(PAR[track]).padStart(2, '0')}:00)")`)).toHaveCount(1);
    await finishAt(page, track, PAR[track] * 60000 - 30000);
    expect(await trackMinutes(page, track)).toBe(PAR[track] - 1);
    await expectVerdict(page, ending, 'yes');
  });

  test(`${track}: exceeded at exactly ${PAR[track]} minutes`, async ({ page }) => {
    await finishAt(page, track, PAR[track] * 60000);
    expect(await trackMinutes(page, track)).toBe(PAR[track]);
    await expectVerdict(page, NORMAL[track], 'no');
  });
}

test('a quick run is within regulation time', async ({ page }) => {
  await reach(page, 'approved');
  await expectVerdict(page, 'approved', 'yes');
});

test('time spent on another track does not count', async ({ page }) => {
  await selectTrack(page, 'management');
  await setTrackTime(page, 'management', 30 * 60000);
  await reach(page, 'approved');
  await expectVerdict(page, 'approved', 'yes');
  expect(await trackMinutes(page, 'management')).toBe(30);
});

test('every ending has the track time and regulation rows', async ({ page }) => {
  for (const track of Object.keys(PAR)) {
    const main = { intern: '#intern', standard: '#compliance', management: '#management', legal: '#legal', hr: '#hr' }[track];
    const endings = await page.locator(`${main} .ending`).evaluateAll((els) => els.map((e) => e.id));
    expect(endings.length).toBeGreaterThan(0);
    for (const id of endings) {
      await expect(page.locator(`#${id} .track-clock`)).toHaveCount(1);
      await expect(page.locator(`#${id} .par`)).toHaveCount(1);
    }
  }
});

test('the regulation-time objective is met when all three main tracks are within time', { tag: '@long' }, async ({ page }) => {
  test.slow();
  for (const ending of ['approved', 'severance', 'executed']) await reach(page, ending);
  await expect(page.locator('.finale-par')).toBeVisible();
  await expect(page.locator('.finale-par .ref-code')).toHaveText(REF.par);
  await page.locator('.objectives summary').click();
  await expect(page.locator('.obj--par .obj-no')).toHaveCSS('display', 'none');
  await expect(page.locator('.obj--par .obj-ref')).toHaveText(REF.par);
});

test('one main track over time misses the regulation-time objective', { tag: '@long' }, async ({ page }) => {
  test.slow();
  for (const ending of ['approved', 'severance']) await reach(page, ending);
  await finishAt(page, 'legal', PAR.legal * 60000);
  await expect(page.locator('#final')).toBeVisible();
  await expect(page.locator('.finale-par')).toBeHidden();
  await page.locator('.objectives summary').click();
  await expect(page.locator('.obj--par .obj-yes')).toHaveCSS('display', 'none');
});

test('the regulation-time objective is not met by speed alone', async ({ page }) => {
  for (const ending of ['approved', 'severance']) await reach(page, ending);
  await page.locator('.objectives summary').click();
  await expect(page.locator('.obj--par .obj-yes')).toHaveCSS('display', 'none');
});

test('the PAR reference restores the objective only', async ({ page }) => {
  await page.locator('#restore summary').click();
  await page.fill('#ref-par', REF.par);
  await page.locator('.objectives summary').click();
  await expect(page.locator('.obj--par .obj-yes')).not.toHaveCSS('display', 'none');
  await expect(page.locator('#final')).toBeHidden();
  await expect(page.locator('.casefile')).toBeHidden();
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('track timers are not fast-forwarded', async ({ page }) => {
    await page.waitForTimeout(1200);
    expect(await trackMinutes(page, 'standard')).toBe(0);
  });
});
