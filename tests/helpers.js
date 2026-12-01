// Shared helpers: open the game, pick a track, and drive each room to a given answer.
const path = require('path');
const { pathToFileURL } = require('url');
const { expect } = require('@playwright/test');

const GAME_URL = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

async function open(page) {
  await page.goto(GAME_URL);
}

async function selectTrack(page, track) {
  await page.locator(`label:has(#mode-${track})`).click();
}

// ---- Standard track ----
const std = {
  r1: (p) => p.fill('#identity', 'unassigned'),
  r2: (p) => p.check('#temporal-before'),
  r3: (p) => p.check('#contact-emergency'),
  r4: async (p) => { await p.check('#terms'); await p.check('#nonbinding'); },
  r5: async (p) => {
    for (const [id, v] of [['final-name', 'Unassigned'], ['final-began', 'before'], ['final-authorize', 'the terms'], ['final-notify', 'THE EMERGENCY'], ['final-am', 'non-binding']]) {
      await p.fill(`#${id}`, v);
    }
  },
};

// ---- Management track ----
const mgt = {
  m1: (p) => p.fill('#m-headcount', '3'),
  m2: (p) => p.check('#q5'),
  m3: (p) => p.check('#m-delegate-replacement'),
  m4: (p) => p.fill('#m-effective', '1996-08-21'),
  m5: (p) => p.fill('#m-code', '3-Q5-1996-REPLACEMENT'),
};

// ---- Legal track ----
const leg = {
  // Answers as amended by Schedule C
  l1: (p) => p.check('#l-applicant'),
  l2: (p) => p.fill('#l-signature', 'the undersigned'),
  l3: (p) => p.check('#lq-schedule'),
  l4: async (p) => { for (const id of ['l-c3', 'l-c7', 'l-c9']) await p.check(`#${id}`); },
  l5: async (p) => {
    for (const [id, v] of [['l-exec-name', 'The Undersigned'], ['l-exec-party', 'the applicant'], ['l-exec-law', 'schedule a']]) await p.fill(`#${id}`, v);
  },
};

// ---- Intern track ----
const int = {
  i1: (p) => p.fill('#i-title', 'intern'),
  i2: (p) => p.check('#i-machine'),
  i3: async (p) => { await p.check('#i-tag-title'); await p.check('#i-tag-start'); },
  i4: (p) => p.check('#i-notyet'),
  i5: async (p) => { await p.fill('#i-out-title', 'Intern'); await p.fill('#i-out-coffee', 'the coffee machine'); },
};

// ---- HR track ----
const hr = {
  h1: (p) => p.fill('#h-label', '4471'),
  h2: (p) => p.check('#h-longer'),
  h3: async (p) => { await p.check('#h-notify-emergency'); await p.check('#h-notify-terms'); },
  h4: (p) => p.check('#h-return'),
  h5: async (p) => {
    for (const [id, v] of [['h-slip-file', '4471'], ['h-slip-service', 'Longer than you'], ['h-slip-emergency', 'the emergency'], ['h-slip-terms', 'TERMS'], ['h-slip-interview', 'unsigned']]) await p.fill(`#${id}`, v);
  },
};

// Every ending, with the steps that reach it. Steps for the management track assume it is selected.
const ENDINGS = {
  approved: { track: 'standard', alternative: false, reach: async (p) => { await std.r1(p); await std.r2(p); await std.r3(p); await std.r4(p); await std.r5(p); } },
  assumed: { track: 'standard', alternative: true, reach: async (p) => { await std.r1(p); await std.r2(p); await std.r3(p); for (const id of ['read', 'understand', 'agree', 'terms', 'waive', 'nonbinding']) await p.check(`#${id}`); } },
  perpetual: { track: 'standard', alternative: true, reach: async (p) => { await std.r1(p); await p.check('#temporal-immediately'); } },
  escalation: { track: 'standard', alternative: true, reach: async (p) => { await std.r1(p); await std.r2(p); await p.check('#contact-myself'); } },
  severance: { track: 'management', alternative: false, reach: async (p) => { await mgt.m1(p); await mgt.m2(p); await mgt.m3(p); await mgt.m4(p); await mgt.m5(p); } },
  selfmanaged: { track: 'management', alternative: true, reach: async (p) => { await mgt.m1(p); await mgt.m2(p); await p.check('#m-delegate-self'); } },
  neverhappened: { track: 'management', alternative: true, reach: async (p) => { await mgt.m1(p); await p.check('#q0'); } },
  executed: { track: 'legal', alternative: false, reach: async (p) => { await leg.l1(p); await leg.l2(p); await leg.l3(p); await leg.l4(p); await leg.l5(p); } },
  selfgoverning: { track: 'legal', alternative: true, reach: async (p) => { await leg.l1(p); await leg.l2(p); await p.check('#lq-none'); } },
  oriented: { track: 'intern', alternative: false, reach: async (p) => { await int.i1(p); await int.i2(p); await int.i3(p); await int.i4(p); await int.i5(p); } },
  hired: { track: 'intern', alternative: true, reach: async (p) => { await int.i1(p); await int.i2(p); await int.i3(p); await p.check('#i-stopped'); } },
  clauseten: { track: 'legal', alternative: true, reach: async (p) => { await leg.l1(p); await leg.l2(p); await leg.l3(p); await leg.l4(p); await p.check('#l-you'); } },
  returned: { track: 'hr', alternative: false, reach: async (p) => { await hr.h1(p); await hr.h2(p); await hr.h3(p); await hr.h4(p); await hr.h5(p); } },
  conflict: { track: 'hr', alternative: true, reach: async (p) => { await hr.h1(p); await hr.h2(p); await hr.h3(p); await p.check('#h-conflict'); } },
};
const MAIN = { standard: '#compliance', management: '#management', legal: '#legal', intern: '#intern', hr: '#hr' };

async function reach(page, ending) {
  const e = ENDINGS[ending];
  await selectTrack(page, e.track);
  await e.reach(page);
  await expect(page.locator(`#${ending}`)).toBeVisible();
}

// Number of rendered elements matching `selector` whose computed counter-increment uses `counter`.
// Counter values themselves live in ::before content, which browsers don't expose as numbers.
function countIncrements(page, selector, counter) {
  return page.evaluate(([sel, name]) => [...document.querySelectorAll(sel)]
    .filter((e) => e.getClientRects().length > 0 && getComputedStyle(e).counterIncrement.split(' ').includes(name)).length,
  [selector, counter]);
}

function clockValue(page) {
  return page.evaluate(() => {
    const cs = getComputedStyle(document.body);
    return { m: parseInt(cs.getPropertyValue('--clock-m'), 10), s: parseInt(cs.getPropertyValue('--clock-s'), 10) };
  });
}

// A play-state change is applied asynchronously: until each animation's `ready` promise resolves,
// the clock can still tick once. Wait for that before reading a frozen or resumed value.
function clockSettled(page) {
  return page.evaluate(() => Promise.all(document.body.getAnimations()
    .filter((a) => a.animationName && a.animationName.startsWith('clock'))
    .map((a) => a.ready)));
}

function clockStates(page) {
  return page.evaluate(() => document.body.getAnimations()
    .filter((a) => a.animationName && a.animationName.startsWith('clock'))
    .map((a) => a.playState));
}

module.exports = { GAME_URL, open, selectTrack, std, mgt, leg, int, hr, ENDINGS, MAIN, reach, countIncrements, clockValue, clockSettled, clockStates };
