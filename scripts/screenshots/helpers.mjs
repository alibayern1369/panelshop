/**
 * Reusable Playwright helpers for PanelShop screenshot capture.
 *
 * HOW TO RUN (from repo root):
 *   npm install
 *   npx playwright install chromium
 *   cp .env.example .env   # then set WP_BASE_URL + credentials
 *   npm run screenshots
 */

import fs from 'node:fs';
import path from 'node:path';
import { SCREENSHOT_DEFAULTS } from './config.mjs';

/**
 * Resolve a page URL from env override or default path.
 * @param {string} baseUrl
 * @param {{ path: string, envKey?: string }} page
 */
export function resolvePageUrl(baseUrl, page) {
  const fromEnv = page.envKey ? process.env[page.envKey]?.trim() : '';
  if (fromEnv) return fromEnv;
  return joinUrl(baseUrl, page.path);
}

/**
 * @param {string} base
 * @param {string} pathname
 */
export function joinUrl(base, pathname) {
  const root = base.replace(/\/$/, '');
  const p = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${root}${p}`;
}

/**
 * Ensure output directories exist: screenshots/{desktop|mobile}/
 * @param {string} rootDir
 * @param {string[]} viewportNames
 */
export function ensureScreenshotDirs(rootDir, viewportNames) {
  fs.mkdirSync(rootDir, { recursive: true });
  for (const name of viewportNames) {
    fs.mkdirSync(path.join(rootDir, name), { recursive: true });
  }
}

/**
 * Login to WordPress admin via wp-login.php.
 * Uses WP_ADMIN_USER / WP_ADMIN_PASSWORD from environment.
 *
 * WHERE TO ADD LOGIN CREDENTIALS → `.env` (see `.env.example`)
 *
 * @param {import('playwright').Page} page
 * @param {string} baseUrl
 */
export async function loginWordPress(page, baseUrl) {
  const user = process.env.WP_ADMIN_USER;
  const password = process.env.WP_ADMIN_PASSWORD;

  if (!user || !password) {
    throw new Error(
      'Missing WP_ADMIN_USER or WP_ADMIN_PASSWORD. Copy .env.example → .env and set credentials.'
    );
  }

  // panelshop_admin=1 keeps wp-login reachable when "hide WP login" is enabled
  const loginUrl = joinUrl(baseUrl, '/wp-login.php?panelshop_admin=1');
  await page.goto(loginUrl, { waitUntil: 'domcontentloaded' });

  // Already logged in → redirect away from login form
  if (!page.url().includes('wp-login.php')) {
    await waitForReady(page);
    return;
  }

  await page.waitForSelector('#user_login', { state: 'visible' });
  await page.fill('#user_login', user);
  await page.fill('#user_pass', password);

  // Remember me reduces re-auth noise during long runs
  const remember = page.locator('#rememberme');
  if (await remember.count()) {
    await remember.check({ force: true }).catch(() => {});
  }

  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 45_000 }).catch(() => null),
    page.click('#wp-submit'),
  ]);

  // Handle incorrect password / captcha / redirect to auth page
  if (page.url().includes('wp-login.php')) {
    const err = await page.locator('#login_error').textContent().catch(() => null);
    throw new Error(`WordPress login failed. ${err?.trim() || 'Still on wp-login.php — check credentials and WP_BASE_URL.'}`);
  }

  await waitForReady(page);
}

/**
 * Wait for network idle + fonts + settle period before capturing.
 * @param {import('playwright').Page} page
 * @param {{ selector?: string, timeout?: number }} [opts]
 */
export async function waitForReady(page, opts = {}) {
  const timeout = opts.timeout ?? SCREENSHOT_DEFAULTS.networkIdleTimeoutMs;

  await page.waitForLoadState('domcontentloaded').catch(() => {});
  await page.waitForLoadState('networkidle', { timeout }).catch(() => {
    // Soft-fail: many WP admin pages keep long-polling; continue after timeout
  });

  if (opts.selector) {
    await page.waitForSelector(opts.selector, { state: 'attached', timeout: 20_000 }).catch(() => {});
  }

  await waitForFontsAndIcons(page);
  await page.waitForTimeout(SCREENSHOT_DEFAULTS.settleMs);
}

/**
 * Wait until document fonts are ready and common icon fonts have painted.
 * @param {import('playwright').Page} page
 */
export async function waitForFontsAndIcons(page) {
  await page
    .evaluate(async (fontWaitMs) => {
      if (document.fonts?.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((r) => setTimeout(r, fontWaitMs)),
        ]);
      }
      // Give dashicons / custom SVG icons a paint frame
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, SCREENSHOT_DEFAULTS.fontWaitMs)
    .catch(() => {});
}

/**
 * Hide WordPress admin notices / update nags that obscure plugin UI.
 * @param {import('playwright').Page} page
 */
export async function hideAdminNotices(page) {
  await page
    .evaluate(() => {
      const selectors = [
        '#wpbody-content > .notice',
        '#wpbody-content > .updated',
        '#wpbody-content > .error',
        '#wpbody-content > .update-nag',
        '.update-nag',
        '.notice-warning',
        '.notice-info:not(.ps-admin-message)',
        '#message',
        '.woocommerce-message',
        '.woocommerce-info',
        '.woocommerce-error',
        '#footer-thankyou',
        '#wpfooter',
      ];
      for (const sel of selectors) {
        document.querySelectorAll(sel).forEach((el) => {
          el.style.setProperty('display', 'none', 'important');
        });
      }
      // Collapse WP admin bar on frontend shots if it eats vertical space
      const bar = document.getElementById('wpadminbar');
      if (bar && !document.body.classList.contains('wp-admin')) {
        bar.style.setProperty('display', 'none', 'important');
        document.documentElement.style.marginTop = '0';
        document.body.classList.remove('admin-bar');
      }
    })
    .catch(() => {});
}

/**
 * Open tabs / details / accordions / dropdown-like UI before capture.
 * Safe no-ops when elements are absent.
 * @param {import('playwright').Page} page
 */
export async function expandInteractiveSections(page) {
  await page
    .evaluate(() => {
      document.querySelectorAll('details:not([open])').forEach((d) => {
        d.open = true;
      });
      document.querySelectorAll('.ps-provider-panel').forEach((panel) => {
        // Keep SMS provider panels visible when present (capture shows active provider)
        if (panel.dataset.provider) {
          /* leave JS-driven visibility alone */
        }
      });
      // Expand collapsed WP postboxes if any appear on plugin screens
      document.querySelectorAll('.postbox.closed').forEach((box) => {
        box.classList.remove('closed');
      });
    })
    .catch(() => {});
}

/**
 * Switch PanelShop admin sidebar tab and wait for panel paint.
 * @param {import('playwright').Page} page
 * @param {string} tabId
 */
export async function switchAdminTab(page, tabId) {
  const tab = page.locator(`.ps-admin-tab[data-tab="${tabId}"]`);
  await tab.waitFor({ state: 'visible', timeout: 15_000 });
  await tab.click();
  await page.waitForSelector(`#ps-panel-${tabId}.active, .ps-admin-panel.active[data-tab="${tabId}"]`, {
    timeout: 10_000,
  });
  if (tabId === 'notifications') {
    // List loads async via REST
    await page.waitForTimeout(800);
    await page.waitForLoadState('networkidle').catch(() => {});
  }
  await waitForFontsAndIcons(page);
  await page.waitForTimeout(SCREENSHOT_DEFAULTS.settleMs);
}

/**
 * Switch customer dashboard tab.
 * @param {import('playwright').Page} page
 * @param {string} tabId
 */
export async function switchDashboardTab(page, tabId) {
  const btn = page.locator(`.ps-nav-item[data-tab="${tabId}"]`).first();
  if ((await btn.count()) === 0) return false;
  await btn.click();
  await page.waitForSelector(`#ps-tab-${tabId}.active, .ps-tab-panel.active#ps-tab-${tabId}`, {
    timeout: 8_000,
  }).catch(() => {});
  await waitForFontsAndIcons(page);
  await page.waitForTimeout(SCREENSHOT_DEFAULTS.settleMs);
  return true;
}

/**
 * Capture a named PNG under screenshots/{viewport}/{name}.png
 * @param {import('playwright').Page} page
 * @param {{ rootDir: string, viewport: string, name: string, fullPage?: boolean, selector?: string, clipToPlugin?: boolean }} opts
 */
export async function captureScreenshot(page, opts) {
  const { rootDir, viewport, name, fullPage = true, selector, clipToPlugin = false } = opts;
  const dir = path.join(rootDir, viewport);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, `${name}.png`);

  await hideAdminNotices(page);
  await expandInteractiveSections(page);
  await waitForFontsAndIcons(page);
  await page.waitForTimeout(SCREENSHOT_DEFAULTS.settleMs);

  if (clipToPlugin && selector) {
    const loc = page.locator(selector).first();
    if (await loc.count()) {
      await loc.screenshot({
        path: filePath,
        type: SCREENSHOT_DEFAULTS.type,
        animations: SCREENSHOT_DEFAULTS.animations,
      });
      return filePath;
    }
  }

  await page.screenshot({
    path: filePath,
    fullPage,
    type: SCREENSHOT_DEFAULTS.type,
    animations: SCREENSHOT_DEFAULTS.animations,
  });

  return filePath;
}

/**
 * Soft layout QA: flag horizontal overflow / broken flex clues.
 * @param {import('playwright').Page} page
 * @returns {Promise<{ ok: boolean, issues: string[] }>}
 */
export async function checkResponsiveLayout(page) {
  return page.evaluate(() => {
    const issues = [];
    const doc = document.documentElement;
    if (doc.scrollWidth > doc.clientWidth + 2) {
      issues.push(`horizontal-overflow: scrollWidth=${doc.scrollWidth} clientWidth=${doc.clientWidth}`);
    }
    // Plugin shells should not spill past viewport
    document.querySelectorAll('#panelshop-admin, #panelshop-dashboard, #panelshop-auth, #panelshop-checkout, .ps-page-shell').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > window.innerWidth + 4) {
        issues.push(`element-overflow: ${el.id || el.className} width=${Math.round(r.width)}`);
      }
    });
    return { ok: issues.length === 0, issues };
  });
}

/**
 * Reveal auth OTP / register / success steps for documentation shots
 * without sending a real SMS (DOM-only demo mode).
 * @param {import('playwright').Page} page
 * @param {'phone' | 'otp' | 'register' | 'success'} step
 */
export async function demoAuthStep(page, step) {
  await page.evaluate((name) => {
    const order = name === 'register' ? ['phone', 'otp', 'register'] : ['phone', 'otp'];
    const idx = order.indexOf(name === 'success' ? 'otp' : name);

    ['phone', 'otp', 'register', 'success'].forEach((key) => {
      const el = document.getElementById(`ps-step-${key}`);
      if (!el) return;
      const active = key === name;
      el.style.display = active ? 'block' : 'none';
      el.classList.toggle('is-active', active);
    });

    if (name === 'otp' || name === 'register') {
      const phoneHint = document.getElementById('ps-otp-phone');
      if (phoneHint) phoneHint.textContent = '09123456789';
      const inputs = document.getElementById('ps-otp-inputs');
      if (inputs && !inputs.children.length) {
        for (let i = 0; i < 5; i++) {
          const input = document.createElement('input');
          input.type = 'text';
          input.maxLength = 1;
          input.className = 'ps-otp-digit';
          input.inputMode = 'numeric';
          inputs.appendChild(input);
        }
      }
    }

    if (name === 'register') {
      document.querySelectorAll('.ps-step-register, .ps-step-register-line').forEach((el) => {
        el.style.display = el.classList.contains('ps-step-register-line') ? 'block' : 'flex';
      });
    }

    document.querySelectorAll('.ps-step').forEach((el) => {
      const s = el.dataset.step;
      const i = order.indexOf(s);
      el.classList.remove('active', 'done');
      if (name === 'success') {
        el.classList.add('done');
        return;
      }
      if (i >= 0 && i < idx) el.classList.add('done');
      if (s === name) el.classList.add('active');
    });
  }, step);

  await page.waitForTimeout(SCREENSHOT_DEFAULTS.settleMs);
}

/**
 * Show a PanelShop admin toast (success / error) for notification shots.
 * @param {import('playwright').Page} page
 * @param {string} message
 * @param {'success' | 'error'} type
 */
export async function showAdminNotification(page, message, type) {
  await page.evaluate(
    ({ message: msg, type: t }) => {
      const el = document.getElementById('ps-admin-message');
      if (!el) return;
      el.textContent = msg;
      el.className = `ps-admin-message ${t}`;
      el.hidden = false;
    },
    { message, type }
  );
  await page.waitForTimeout(200);
}

/**
 * Open admin modal for shipping method or notification form.
 * @param {import('playwright').Page} page
 * @param {'shipping' | 'notification'} kind
 */
export async function openAdminModal(page, kind) {
  if (kind === 'shipping') {
    await switchAdminTab(page, 'checkout');
    const add = page.locator('.ps-add-method[data-type="shipping"]');
    await add.scrollIntoViewIfNeeded();
    await add.click();
  } else {
    await switchAdminTab(page, 'notifications');
    await page.click('#ps-add-notification');
  }
  await page.waitForSelector('#ps-admin-modal:not([hidden])', { timeout: 8_000 });
  await page.waitForTimeout(SCREENSHOT_DEFAULTS.settleMs);
}

/**
 * Close admin modal if open.
 * @param {import('playwright').Page} page
 */
export async function closeAdminModal(page) {
  const modal = page.locator('#ps-admin-modal:not([hidden])');
  if ((await modal.count()) === 0) return;
  await page.locator('#ps-admin-modal .ps-admin-modal-close').first().click().catch(() => {});
  await page.waitForSelector('#ps-admin-modal[hidden]', { timeout: 5_000 }).catch(() => {});
}

/**
 * Force-show checkout step N for docs when cart/session allows the shell to render.
 * @param {import('playwright').Page} page
 * @param {1 | 2 | 3} step
 */
export async function demoCheckoutStep(page, step) {
  const exists = await page.locator('#ps-checkout-step-1, #panelshop-checkout').count();
  if (!exists) return false;

  await page.evaluate((n) => {
    [1, 2, 3].forEach((s) => {
      const el = document.getElementById(`ps-checkout-step-${s}`);
      if (el) el.style.display = s === n ? 'block' : 'none';
    });
    document.querySelectorAll('.ps-progress-step').forEach((el) => {
      const s = parseInt(el.dataset.step, 10);
      el.classList.remove('active', 'done');
      if (s === n) el.classList.add('active');
      if (s < n) el.classList.add('done');
    });
    document.querySelectorAll('.ps-progress-connector').forEach((el) => {
      const after = parseInt(el.dataset.after, 10);
      el.classList.toggle('done', after < n);
    });
  }, step);

  await page.waitForTimeout(SCREENSHOT_DEFAULTS.settleMs);
  return true;
}

/**
 * Open dashboard address modal if the button exists.
 * @param {import('playwright').Page} page
 */
export async function openDashboardAddressModal(page) {
  const btn = page.locator('#ps-add-address-btn');
  if ((await btn.count()) === 0) return false;
  await btn.click();
  // Modal uses display:flex / display:none (not the HTML hidden attribute)
  await page.waitForFunction(() => {
    const modal = document.getElementById('ps-address-modal');
    return modal && getComputedStyle(modal).display !== 'none';
  }, { timeout: 5_000 }).catch(() => {});
  await page.waitForTimeout(SCREENSHOT_DEFAULTS.settleMs);
  const visible = await page.locator('#ps-address-modal').evaluate((el) => getComputedStyle(el).display !== 'none').catch(() => false);
  return !!visible;
}

/**
 * Parse CLI flags: --viewport=desktop|mobile|all  --suite=admin|frontend|all  --headed
 * @param {string[]} argv
 */
export function parseCliArgs(argv) {
  const flags = {
    viewport: 'all',
    suite: 'all',
    headed: false,
  };

  for (const arg of argv) {
    if (arg === '--headed') flags.headed = true;
    if (arg.startsWith('--viewport=')) flags.viewport = arg.split('=')[1];
    if (arg.startsWith('--suite=')) flags.suite = arg.split('=')[1];
  }

  if (process.env.SKIP_ADMIN === 'true' && flags.suite === 'all') {
    flags.suite = 'frontend';
  }
  if (process.env.SKIP_FRONTEND === 'true' && flags.suite === 'all') {
    flags.suite = 'admin';
  }

  return flags;
}

/**
 * Append a line to the run log and stdout.
 * @param {string[]} log
 * @param {string} message
 */
export function log(logLines, message) {
  const line = `[${new Date().toISOString()}] ${message}`;
  logLines.push(line);
  console.log(message);
}
