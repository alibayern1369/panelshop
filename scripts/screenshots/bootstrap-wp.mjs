/**
 * Bootstrap WordPress + WooCommerce + PanelShop for screenshot runs.
 * Requires docker compose stack from docker-compose.yml to be running.
 */

import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const composeFile = path.join(__dirname, 'docker-compose.yml');

const ADMIN_USER = process.env.WP_ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.WP_ADMIN_PASSWORD || 'PanelShopShot!2026';
const ADMIN_EMAIL = process.env.WP_ADMIN_EMAIL || 'admin@example.com';
const SITE_URL = process.env.WP_BASE_URL || 'http://localhost:8080';

function sh(cmd, opts = {}) {
  console.log(`$ ${cmd}`);
  return execSync(cmd, {
    stdio: 'inherit',
    cwd: __dirname,
    ...opts,
  });
}

function wp(args) {
  sh(
    `docker compose -f "${composeFile}" run --rm wpcli wp ${args}`,
    { env: { ...process.env, WP_CLI_CACHE_DIR: '/tmp/.wp-cli/cache' } }
  );
}

function waitHttp(url, attempts = 60) {
  for (let i = 0; i < attempts; i++) {
    try {
      execSync(`curl -sf -o NUL "${url}"`, { stdio: 'ignore' });
      console.log(`Ready: ${url}`);
      return;
    } catch {
      // Windows may not have curl -sf the same way; try PowerShell
      try {
        execSync(
          `powershell -NoProfile -Command "Invoke-WebRequest -Uri '${url}' -UseBasicParsing -TimeoutSec 3 | Out-Null"`,
          { stdio: 'ignore' }
        );
        console.log(`Ready: ${url}`);
        return;
      } catch {
        console.log(`Waiting for WordPress… (${i + 1}/${attempts})`);
        execSync('powershell -NoProfile -Command "Start-Sleep -Seconds 3"');
      }
    }
  }
  throw new Error(`WordPress not reachable at ${url}`);
}

console.log('Bootstrapping WordPress for PanelShop screenshots…');
waitHttp(SITE_URL);

// Install core if needed
try {
  wp('core is-installed');
  console.log('WordPress already installed.');
} catch {
  wp(
    `core install --url="${SITE_URL}" --title="PanelShop Screenshots" --admin_user="${ADMIN_USER}" --admin_password="${ADMIN_PASS}" --admin_email="${ADMIN_EMAIL}" --skip-email`
  );
}

wp('rewrite structure "/%postname%/" --hard');
wp('plugin install woocommerce --activate');
wp('plugin activate panelshop');
wp('wc tool run install_pages --user=1');

// Sample product for optional product screenshots
try {
  wp(
    'post create --post_type=product --post_title="نمونه محصول پنل‌شاپ" --post_status=publish --porcelain'
  );
} catch {
  console.log('Sample product create skipped (may already exist).');
}

console.log('\nBootstrap complete.');
console.log(`URL:  ${SITE_URL}`);
console.log(`User: ${ADMIN_USER}`);
console.log(`Pass: ${ADMIN_PASS}`);
