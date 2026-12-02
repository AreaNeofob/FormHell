// Source-level checks for the build plan's ground rules. These read index.html directly.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const css = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');

// Source checks don't depend on the browser; run them once.
test.beforeEach(({}, testInfo) => test.skip(testInfo.project.name !== 'chromium', 'source check, runs once'));

test('contains no JavaScript', () => {
  expect(html).not.toMatch(/<script\b/i);
  expect(html).not.toMatch(/\son[a-z]+\s*=/i); // inline event handlers
  expect(html).not.toMatch(/javascript:/i);
});

test('loads nothing from the network', () => {
  // Plain <a> links are allowed: following one is the player's choice, not something the page loads.
  const withoutLinks = html.replace(/<a\s[^>]*>/gi, '');
  expect(withoutLinks).not.toMatch(/\b(src|href)\s*=\s*"(https?:)?\/\//i);
});

test('outside links only go to the game\'s own repository', () => {
  const links = [...html.matchAll(/<a\s[^>]*href="(https?:[^"]*)"/gi)].map((m) => m[1]);
  expect(links.length).toBeGreaterThanOrEqual(3);
  for (const link of links) expect(link).toMatch(/^https:\/\/github\.com\/AreaNeofob\/FormHell(\/|$)/);
  expect(links).toContain('https://github.com/AreaNeofob/FormHell/issues/new');
  expect(css).not.toMatch(/url\(\s*['"]?(https?:)?\/\//i);
  expect(css).not.toMatch(/@import/i);
});

test('never nests :has() inside :has()', () => {
  // An invalid selector silently drops its whole rule, so this must never happen.
  const offenders = [];
  let i = css.indexOf(':has(');
  while (i !== -1) {
    let depth = 0;
    let j = i + 4;
    for (; j < css.length; j++) {
      if (css[j] === '(') depth++;
      else if (css[j] === ')' && --depth === 0) break;
    }
    const inner = css.slice(i + 5, j);
    if (inner.includes(':has(')) offenders.push(css.slice(i, j + 1).slice(0, 120));
    i = css.indexOf(':has(', i + 1);
  }
  expect(offenders).toEqual([]);
});

test('answers are never given as a range or step limit', () => {
  // Number and date inputs can be stepped with arrow keys straight to a min = max answer.
  expect(html).not.toMatch(/<input[^>]*type="(number|date|range|time|month|week)"/i);
  expect(html).not.toMatch(/<input[^>]*\s(min|max|step)=/i);
});

test('text answers are protected from phone autocorrect', () => {
  const textInputs = html.match(/<input[^>]*type="text"[^>]*>/g) || [];
  expect(textInputs.length).toBeGreaterThan(0);
  for (const input of textInputs) {
    expect(input).toContain('autocapitalize="off"');
    expect(input).toContain('autocorrect="off"');
    expect(input).toContain('spellcheck="false"');
    expect(input).toMatch(/pattern="/);
  }
});

test('has no print feature (dropped on purpose)', () => {
  // HTML can't open the print dialog, so the old "print-ready" links only scrolled the page.
  expect(css).not.toMatch(/@media print/);
  expect(html).not.toMatch(/print-ready|escape-link/i);
});

test('has link-preview tags whose image exists in the repo and is 1200 x 630', () => {
  const meta = (attr, name) => (html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)">`)) || [])[1];
  const site = 'https://areaneofob.github.io/FormHell/';
  expect(meta('property', 'og:url')).toBe(site);
  for (const name of ['og:title', 'og:description', 'og:image:alt']) expect(meta('property', name)).toBeTruthy();
  expect(meta('property', 'og:description')).toBe(meta('name', 'description'));
  expect(meta('name', 'twitter:card')).toBe('summary_large_image');
  const image = meta('property', 'og:image');
  expect(image.startsWith(site)).toBe(true);
  const png = fs.readFileSync(path.join(__dirname, '..', image.slice(site.length)));
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  // Width and height are the first two fields of the IHDR chunk
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  expect([meta('property', 'og:image:width'), meta('property', 'og:image:height')]).toEqual(['1200', '630']);
});

test('the README screenshots exist', () => {
  const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  const images = [...readme.matchAll(/!\[[^\]]*\]\(([^)]+)\)|<img src="([^"]+)"/g)].map((m) => m[1] || m[2]);
  expect(images.length).toBeGreaterThan(0);
  for (const image of images) expect(fs.existsSync(path.join(__dirname, '..', image)), image).toBe(true);
});

test('has a version number disguised as a control number', () => {
  expect(html).toMatch(/<p class="control-no">Control No\. DEA-0-0-\d{4} · <a href="[^"]+">Complaints<\/a><\/p>/);
});

test('hints, filing and claim buttons are one-way radios with unique names', () => {
  const names = [...html.matchAll(/class="(?:hint-request|file-disposition|claim-commendation|cancel)"><input[^>]*type="radio" name="([^"]+)"/g)].map((m) => m[1]);
  expect(names.length).toBe(15 + 14 + 14 + 1); // hints, filing buttons, commendation claims, cancel
  expect(new Set(names).size).toBe(names.length);
});
