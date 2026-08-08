/**
 * PanelShop — production screenshot capture workflow
 * ==================================================
 *
 * Captures desktop (1440×1200) + mobile (390×844) PNGs of every important
 * admin settings tab, modal, notification, and frontend plugin surface.
 *
 * HOW TO RUN
 * ----------
 *   npm install
 *   npx playwright install chromium
 *   cp .env.example .env          ← set WP_BASE_URL, WP_ADMIN_USER, WP_ADMIN_PASSWORD
 *   npm run screenshots
 *
 * Optional:
 *   npm run screenshots:desktop
 *   npm run screenshots:mobile
 *   npm run screenshots:admin
 *   npm run screenshots:frontend
 *   npm run screenshots:headed
 *
 * WHERE TO ADD NEW URLs
 * ---------------------
 *   → scripts/screenshots/config.mjs  (FRONTEND_PAGES, ADMIN_TABS, DASHBOARD_TABS)
 *
 * WHERE TO ADD LOGIN CREDENTIALS
 * ------------------------------
 *   → `.env` (from `.env.example`): WP_ADMIN_USER, WP_ADMIN_PASSWORD, WP_BASE_URL
 *
 * Output:
 *   screenshots/desktop/*.png
 *   screenshots/mobile/*.png
 *   screenshots/report.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import dotenv from 'dotenv';
import { chromium } from 'playwright';

import {
  VIEWPORTS,
  ADMIN_TABS,
  ADMIN_ROUTES,
  DASHBOARD_TABS,
  FRONTEND_PAGES,
} from './config.mjs';

import {
  ensureScreenshotDirs,
  loginWordPress,
  waitForReady,
  hideAdminNotices,
  switchAdminTab,
  switchDashboardTab,
  captureScreenshot,
  checkResponsiveLayout,
  demoAuthStep,
  demoCheckoutStep,
  showAdminNotification,
  openAdminModal,
  closeAdminModal,
  openDashboardAddressModal,
  resolvePageUrl,
  joinUrl,
  parseCliArgs,
  log,
} from './helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(ROOT, '.env') });

const require = createRequire(import.meta.url);
const pwConfig = require(path.join(ROOT, 'playwright.config.js'));

const flags = parseCliArgs(process.argv.slice(2));
const baseUrl = (process.env.WP_BASE_URL || pwConfig.use?.baseURL || 'http://localhost').replace(/\/$/, '');
const screenshotsDir = process.env.SCREENSHOTS_DIR
  ? path.resolve(process.env.SCREENSHOTS_DIR)
  : path.join(ROOT, 'screenshots');

const slowMo = Number(process.env.SLOW_MO || 0) || 0;
const headed = flags.headed || process.env.HEADED === 'true';

/** @type {string[]} */
const logLines = [];
/** @type {Array<Record<string, unknown>>} */
const report = [];

/**
 * @param {import('playwright').Browser} browser
 * @param {import('./config.mjs').Viewport} viewport
 */
async function createContext(browser, viewport) {
  return browser.newContext({
    ...pwConfig.contextDefaults,
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 2,
    isMobile: !!viewport.isMobile,
    hasTouch: !!viewport.isMobile,
    baseURL: baseUrl,
  });
}

/**
 * @param {import('playwright').Page} page
 * @param {string} viewportName
 * @param {string} name
 * @param {Partial<{ fullPage: boolean, selector: string, clipToPlugin: boolean }>} [opts]
 */
async function shot(page, viewportName, name, opts = {}) {
  const layout = await checkResponsiveLayout(page);
  const filePath = await captureScreenshot(page, {
    rootDir: screenshotsDir,
    viewport: viewportName,
    name,
    fullPage: opts.fullPage !== false,
    selector: opts.selector,
    clipToPlugin: opts.clipToPlugin,
  });
  report.push({
    viewport: viewportName,
    name,
    file: path.relative(ROOT, filePath).replace(/\\/g, '/'),
    layoutOk: layout.ok,
    layoutIssues: layout.issues,
  });
  log(logLines, `  ✓ ${viewportName}/${name}.png${layout.ok ? '' : ' ⚠ layout'}`);
  return filePath;
}

/**
 * Admin suite: plugin dashboard, all settings tabs, modals, toasts.
 * @param {import('playwright').Page} page
 * @param {string} viewportName
 */
async function captureAdminSuite(page, viewportName) {
  log(logLines, `\n→ Admin suite (${viewportName})`);

  const adminUrl = joinUrl(baseUrl, ADMIN_ROUTES.pluginDashboard);
  await page.goto(adminUrl, { waitUntil: 'domcontentloaded' });
  await waitForReady(page, { selector: '#panelshop-admin' });
  await hideAdminNotices(page);

  // Guard: plugin UI must be present
  if ((await page.locator('#panelshop-admin').count()) === 0) {
    log(logLines, '  ✗ #panelshop-admin not found — is PanelShop active and user an Administrator?');
    report.push({ viewport: viewportName, name: 'admin', error: 'panelshop-admin missing' });
    return;
  }

  // Wait for JS-rendered panels
  await page.waitForSelector('#ps-admin-panels .ps-admin-panel', { timeout: 20_000 });
  await page.waitForTimeout(500);

  // Main dashboard (general tab default)
  await switchAdminTab(page, 'general');
  await shot(page, viewportName, 'dashboard', { selector: '#panelshop-admin' });

  // Every settings tab
  for (const tab of ADMIN_TABS) {
    await switchAdminTab(page, tab.id);
    await hideAdminNotices(page);

    // SMS: ensure active provider panel is scrolled into view
    if (tab.id === 'sms') {
      const provider = page.locator('.ps-provider-panel:visible, .ps-provider-panel').first();
      if (await provider.count()) await provider.scrollIntoViewIfNeeded().catch(() => {});
    }

    await shot(page, viewportName, tab.file, { selector: '#panelshop-admin' });
  }

  // Success + error notification states
  await switchAdminTab(page, 'general');
  await showAdminNotification(page, 'تنظیمات با موفقیت ذخیره شد.', 'success');
  await shot(page, viewportName, 'notification-success');
  await showAdminNotification(page, 'خطا در ذخیره تنظیمات.', 'error');
  await shot(page, viewportName, 'notification-error');
  // Clear toast
  await page.evaluate(() => {
    const el = document.getElementById('ps-admin-message');
    if (el) el.hidden = true;
  });

  // Modals / forms
  try {
    await openAdminModal(page, 'shipping');
    await shot(page, viewportName, 'modal-shipping-method', { fullPage: false });
    await closeAdminModal(page);
  } catch (e) {
    log(logLines, `  · skip modal-shipping-method: ${e.message}`);
  }

  try {
    await openAdminModal(page, 'notification');
    await shot(page, viewportName, 'modal-notification', { fullPage: false });
    await closeAdminModal(page);
  } catch (e) {
    log(logLines, `  · skip modal-notification: ${e.message}`);
  }

  // Payment method modal (second form variant)
  try {
    await switchAdminTab(page, 'checkout');
    const payBtn = page.locator('.ps-add-method[data-type="payment"]');
    await payBtn.scrollIntoViewIfNeeded();
    await payBtn.click();
    await page.waitForSelector('#ps-admin-modal:not([hidden])', { timeout: 8_000 });
    await shot(page, viewportName, 'modal-payment-method', { fullPage: false });
    await closeAdminModal(page);
  } catch (e) {
    log(logLines, `  · skip modal-payment-method: ${e.message}`);
  }

  // Tables / lists: notifications list + shipping methods list (already in checkout tab)
  await switchAdminTab(page, 'checkout');
  const methodsCard = page.locator('.ps-admin-card').filter({ hasText: 'روش‌های ارسال' }).first();
  if (await methodsCard.count()) {
    await methodsCard.scrollIntoViewIfNeeded();
    await shot(page, viewportName, 'list-shipping-methods');
  }

  await switchAdminTab(page, 'notifications');
  await page.waitForTimeout(600);
  await shot(page, viewportName, 'list-notifications');
}

/**
 * Frontend suite: auth states, cart, checkout steps, dashboard tabs, legal pages.
 * @param {import('playwright').Page} page
 * @param {string} viewportName
 */
async function captureFrontendSuite(page, viewportName) {
  log(logLines, `\n→ Frontend suite (${viewportName})`);

  // --- Auth page + demo states (OTP / register / success) ---
  const authPage = FRONTEND_PAGES.find((p) => p.file === 'frontend-auth');
  if (authPage) {
    const url = resolvePageUrl(baseUrl, authPage);
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await waitForReady(page, { selector: authPage.selector });

    if ((await page.locator('#panelshop-auth').count()) > 0) {
      await hideAdminNotices(page);
      await demoAuthStep(page, 'phone');
      await shot(page, viewportName, 'frontend-auth');
      await demoAuthStep(page, 'otp');
      await shot(page, viewportName, 'frontend-auth-otp');
      await demoAuthStep(page, 'register');
      await shot(page, viewportName, 'frontend-auth-register');
      await demoAuthStep(page, 'success');
      await shot(page, viewportName, 'frontend-auth-success');
    } else {
      log(logLines, `  · skip auth — #panelshop-auth missing at ${url}`);
    }
  }

  // --- Remaining public pages ---
  for (const pageDef of FRONTEND_PAGES) {
    if (pageDef.file === 'frontend-auth') continue; // already handled with states

    const url = resolvePageUrl(baseUrl, pageDef);
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45_000 });
      await waitForReady(page, { selector: pageDef.selector });
      await hideAdminNotices(page);

      const hasShell = (await page.locator(pageDef.selector).count()) > 0;
      if (!hasShell) {
        // Still capture what rendered (redirect / empty / theme page)
        log(logLines, `  · ${pageDef.file}: selector not found — capturing full page anyway`);
      }

      await shot(page, viewportName, pageDef.file);

      // Checkout: capture steps 1–3 when shell exists
      if (pageDef.file === 'frontend-checkout' && (await page.locator('#ps-checkout-step-1, #panelshop-checkout').count())) {
        for (const step of [1, 2, 3]) {
          const ok = await demoCheckoutStep(page, /** @type {1|2|3} */ (step));
          if (ok) await shot(page, viewportName, `frontend-checkout-step-${step}`);
        }

        // Checkout address modal
        const addAddr = page.locator('#ps-checkout-add-address-btn');
        if (await addAddr.count()) {
          await demoCheckoutStep(page, 1);
          await addAddr.click().catch(() => {});
          await page.waitForFunction(() => {
            const modal = document.getElementById('ps-checkout-address-modal');
            return modal && getComputedStyle(modal).display !== 'none';
          }, { timeout: 5_000 }).catch(() => {});
          const checkoutModalVisible = await page
            .locator('#ps-checkout-address-modal')
            .evaluate((el) => getComputedStyle(el).display !== 'none')
            .catch(() => false);
          if (checkoutModalVisible) {
            await shot(page, viewportName, 'modal-checkout-address', { fullPage: false });
            await page.locator('#ps-checkout-address-modal [data-close-modal]').first().click().catch(() => {});
          }
        }
      }

      // Dashboard: every tab + address modal + empty-ish lists
      if (pageDef.file === 'frontend-dashboard' && (await page.locator('#panelshop-dashboard').count())) {
        for (const tab of DASHBOARD_TABS) {
          const switched = await switchDashboardTab(page, tab.id);
          if (!switched) {
            log(logLines, `  · skip ${tab.file} (tab not enabled)`);
            continue;
          }
          await hideAdminNotices(page);
          await shot(page, viewportName, tab.file);
        }

        await switchDashboardTab(page, 'addresses');
        const opened = await openDashboardAddressModal(page);
        if (opened) {
          await shot(page, viewportName, 'modal-dashboard-address', { fullPage: false });
          await page.locator('#ps-address-modal [data-close-modal]').first().click().catch(() => {});
        }
      }
    } catch (e) {
      log(logLines, `  · skip ${pageDef.file}: ${e.message}`);
      report.push({ viewport: viewportName, name: pageDef.file, error: e.message });
    }
  }

  // Optional WooCommerce product page (gallery / variations / wishlist widgets)
  const productUrl = process.env.WP_PRODUCT_URL?.trim();
  if (productUrl) {
    try {
      await page.goto(productUrl, { waitUntil: 'domcontentloaded' });
      await waitForReady(page);
      await hideAdminNotices(page);
      await shot(page, viewportName, 'frontend-product');
    } catch (e) {
      log(logLines, `  · skip frontend-product: ${e.message}`);
    }
  }
}

/**
 * @param {import('./config.mjs').Viewport} viewport
 * @param {import('playwright').Browser} browser
 */
async function runViewport(browser, viewport) {
  log(logLines, `\n═══ Viewport: ${viewport.name} (${viewport.width}×${viewport.height}) ═══`);
  const context = await createContext(browser, viewport);
  const page = await context.newPage();

  page.setDefaultTimeout(45_000);
  page.setDefaultNavigationTimeout(45_000);

  // Login once per viewport (shared cookies for admin + frontend)
  await loginWordPress(page, baseUrl);
  log(logLines, `  Logged in → ${page.url()}`);

  if (flags.suite === 'all' || flags.suite === 'admin') {
    await captureAdminSuite(page, viewport.name);
  }
  if (flags.suite === 'all' || flags.suite === 'frontend') {
    await captureFrontendSuite(page, viewport.name);
  }

  await context.close();
}

async function main() {
  log(logLines, 'PanelShop screenshot automation');
  log(logLines, `Base URL: ${baseUrl}`);
  log(logLines, `Output:   ${screenshotsDir}`);
  log(logLines, `Suite:    ${flags.suite} | Viewport filter: ${flags.viewport}`);

  if (!process.env.WP_ADMIN_USER || !process.env.WP_ADMIN_PASSWORD) {
    console.error('\nMissing credentials. Copy .env.example to .env and set:');
    console.error('  WP_BASE_URL, WP_ADMIN_USER, WP_ADMIN_PASSWORD\n');
    process.exit(1);
  }

  const viewportList =
    flags.viewport === 'all'
      ? Object.values(VIEWPORTS)
      : [VIEWPORTS[flags.viewport]].filter(Boolean);

  if (!viewportList.length) {
    console.error(`Unknown --viewport=${flags.viewport}. Use desktop, mobile, or all.`);
    process.exit(1);
  }

  ensureScreenshotDirs(
    screenshotsDir,
    viewportList.map((v) => v.name)
  );

  const browser = await chromium.launch({
    ...pwConfig.launchOptions,
    headless: !headed,
    slowMo: headed ? slowMo || 50 : slowMo,
  });

  const started = Date.now();

  try {
    for (const viewport of viewportList) {
      await runViewport(browser, viewport);
    }
  } finally {
    await browser.close();
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    baseUrl,
    durationMs: Date.now() - started,
    suite: flags.suite,
    viewports: viewportList.map((v) => v.name),
    captures: report,
    layoutWarnings: report.filter((r) => r.layoutOk === false),
  };

  fs.writeFileSync(path.join(screenshotsDir, 'report.json'), JSON.stringify(summary, null, 2), 'utf8');
  fs.writeFileSync(path.join(screenshotsDir, 'run.log'), logLines.join('\n') + '\n', 'utf8');

  const ok = report.filter((r) => !r.error).length;
  const failed = report.filter((r) => r.error).length;
  const layoutWarn = summary.layoutWarnings.length;

  log(logLines, `\nDone in ${((Date.now() - started) / 1000).toFixed(1)}s`);
  log(logLines, `Captures: ${ok} ok, ${failed} skipped/failed, ${layoutWarn} layout warnings`);
  log(logLines, `Report:   ${path.join(screenshotsDir, 'report.json')}`);
}

main().catch((err) => {
  console.error('\nScreenshot run failed:\n', err);
  process.exit(1);
});
