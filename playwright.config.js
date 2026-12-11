// Playwright configuration for Form Hell's test suite.
// The game is a single static file, so tests open index.html directly (file://).
// Set CHROMIUM_PATH to use an already-installed Chromium instead of Playwright's download.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { defineConfig, devices } = require('@playwright/test');

const localChromium = process.env.CHROMIUM_PATH
  ? { launchOptions: { executablePath: process.env.CHROMIUM_PATH } }
  : {};

// macOS 27 workaround: Playwright's Firefox still reads ~/Library/Application Support/Firefox,
// which macOS protects, and exits with "Could not find profile folder". Pointing its home
// lookup at an empty temporary folder lets it start (microsoft/playwright#42768).
// Remove once Playwright's Firefox starts on macOS without it.
const macFirefox = process.platform === 'darwin'
  ? { launchOptions: { env: { ...process.env, CFFIXED_USER_HOME: fs.mkdtempSync(path.join(os.tmpdir(), 'pw-firefox-home-')) } } }
  : {};

module.exports = defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { viewport: { width: 1000, height: 900 } },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1000, height: 900 }, ...localChromium } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1000, height: 900 }, ...macFirefox } },
    // WebKit gets twice the default 30 s per test: Playwright's WebKit is slow on Windows (issue #45).
    // On Windows it also skips the tests tagged @long, which play several whole tracks in one page:
    // with many workers they stall there for minutes (they pass when run alone), while CI's WebKit,
    // Firefox and Chromium run them everywhere. Safari itself doesn't exist for Windows.
    { name: 'webkit', timeout: 60_000, grepInvert: process.platform === 'win32' ? /@long/ : undefined, use: { ...devices['Desktop Safari'], viewport: { width: 1000, height: 900 } } },
  ],
});
