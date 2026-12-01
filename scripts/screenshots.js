// Regenerates the link-preview image and the README screenshots from the built game:
//   preview.png              1200 x 630, used by the Open Graph / Twitter meta tags
//   docs/screenshot-room.png  a room with a wrong answer (no puzzle answers shown)
//   docs/screenshot-ending.png the Intern track's ending and scorecard
// Run `npm run screenshots` after visual changes. Set CHROMIUM_PATH to use an installed Chromium.
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('@playwright/test');

const root = path.join(__dirname, '..');
const url = pathToFileURL(path.join(root, 'index.html')).href;

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  // Reduced motion: the loading bar sits at 99% and nothing is caught mid-animation
  const context = (viewport, deviceScaleFactor) => browser.newContext({ viewport, deviceScaleFactor, reducedMotion: 'reduce' });

  // Link preview: the top of the opening screen
  let page = await (await context({ width: 1200, height: 630 }, 1)).newPage();
  await page.goto(url);
  // Only the title block: no cut-off track cards at the bottom, and no version number to go stale
  await page.addStyleTag({ content: '.control-no, .tracks, .masthead > .button, .objectives, .masthead > .violation { display: none !important; } .masthead { padding-top: 4.5rem; }' });
  await page.screenshot({ path: path.join(root, 'preview.png') });

  // A room with a wrong answer
  page = await (await context({ width: 900, height: 900 }, 2)).newPage();
  await page.goto(url);
  // The progress rail is sticky; let it scroll with the page so it doesn't cover the shots
  await page.addStyleTag({ content: '.progress { position: static !important; }' });
  await page.fill('#identity', 'Jane Doe');
  await page.locator('#identity').blur();
  await page.locator('#room-1').screenshot({ path: path.join(root, 'docs', 'screenshot-room.png') });

  // An ending, from the Intern track (the tutorial, so it gives little away)
  await page.locator('label:has(#mode-intern)').click();
  await page.fill('#i-title', 'intern');
  await page.check('#i-machine');
  await page.check('#i-tag-title');
  await page.check('#i-tag-start');
  await page.check('#i-notyet');
  await page.fill('#i-out-title', 'intern');
  await page.fill('#i-out-coffee', 'the coffee machine');
  // A plausible time instead of 00:00: wind the clock and the Intern track timer forward
  await page.evaluate(() => document.body.getAnimations().forEach((a) => {
    if (a.animationName.startsWith('clock')) a.currentTime = 167000;
    if (a.animationName.startsWith('track-int')) a.currentTime = 118000;
  }));
  await page.locator('#oriented .ending-inner').screenshot({ path: path.join(root, 'docs', 'screenshot-ending.png') });

  await browser.close();
})();
