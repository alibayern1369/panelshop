/**
 * Capture case-study screenshots of the interactive demo.
 * Run: node scripts/capture-demo-screenshots.mjs
 * (expects demo on http://127.0.0.1:3000 — npm run dev or next start)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'screenshots');
const BASE = process.env.DEMO_URL || 'http://127.0.0.1:3000';

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'login', path: '/login' },
  { name: 'cart', path: '/cart' },
  { name: 'checkout', path: '/checkout' },
  { name: 'account', path: '/account' },
  { name: 'thank-you', path: '/thank-you' },
];

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1100 },
  deviceScaleFactor: 2,
  locale: 'fa-IR',
});
const page = await context.newPage();

for (const p of PAGES) {
  await page.goto(`${BASE}${p.path}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(500);
  // Hide sticky demo banner for cleaner portfolio shots
  await page.addStyleTag({ content: '.ps-demo-banner{display:none!important}' });
  const file = path.join(OUT, `${p.name}.png`);
  await page.screenshot({ path: file, fullPage: true, type: 'png' });
  console.log('saved', path.relative(ROOT, file));
}

await browser.close();
console.log('done');
