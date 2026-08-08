/**
 * Playwright shared configuration for PanelShop screenshot automation.
 *
 * Credentials & site URL live in `.env` (see `.env.example`).
 * The capture script reads this file for browser / timeout defaults.
 *
 * Run:
 *   npm install
 *   npx playwright install chromium
 *   npm run screenshots
 *
 * @see scripts/screenshots/capture.mjs
 * @see scripts/screenshots/config.mjs  ← add new URLs / targets here
 */

/** @type {import('playwright').LaunchOptions} */
const launchOptions = {
  headless: true,
  // High-quality screenshots: disable animations that can cause blur mid-frame
  args: ['--font-render-hinting=none', '--disable-lcd-text'],
};

/** @type {import('playwright').BrowserContextOptions} */
const contextDefaults = {
  locale: 'fa-IR',
  timezoneId: 'Asia/Tehran',
  colorScheme: 'light',
  deviceScaleFactor: 2, // retina-quality PNGs for portfolio use
  reducedMotion: 'reduce',
};

module.exports = {
  timeout: 60_000,
  expect: { timeout: 15_000 },
  retries: 0,
  workers: 1,
  outputDir: 'screenshots/.playwright-output',
  use: {
    ...contextDefaults,
    baseURL: process.env.WP_BASE_URL || 'http://localhost',
    ignoreHTTPSErrors: true,
    screenshot: 'off',
    video: 'off',
    trace: 'off',
    actionTimeout: 20_000,
    navigationTimeout: 45_000,
  },
  projects: [
    {
      name: 'desktop',
      use: {
        viewport: { width: 1440, height: 1200 },
      },
    },
    {
      name: 'mobile',
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  launchOptions,
  contextDefaults,
};
