/**
 * PanelShop screenshot targets & viewports.
 *
 * ---------------------------------------------------------------------------
 * WHERE TO ADD NEW URLs / PAGES
 * ---------------------------------------------------------------------------
 * 1. Frontend pages  → FRONTEND_PAGES array below
 * 2. Admin setting tabs → ADMIN_TABS array (must match data-tab in admin UI)
 * 3. Dashboard user tabs → DASHBOARD_TABS array
 * 4. Optional product URL → set WP_PRODUCT_URL in `.env`
 *
 * Page slugs match PanelShop_Activator::get_page_definitions() defaults.
 * If your site uses different permalinks, override paths in `.env` or edit
 * the `path` fields below.
 */

/** @typedef {{ name: string, width: number, height: number, isMobile?: boolean }} Viewport */

/** @type {Record<'desktop' | 'mobile', Viewport>} */
export const VIEWPORTS = {
  desktop: { name: 'desktop', width: 1440, height: 1200, isMobile: false },
  mobile: { name: 'mobile', width: 390, height: 844, isMobile: true },
};

/**
 * Admin settings tabs (sidebar buttons with data-tab="…").
 * Names become filenames: settings-{name}.png
 */
export const ADMIN_TABS = [
  { id: 'general', file: 'settings-general', label: 'تنظیمات عمومی' },
  { id: 'styling', file: 'settings-styling', label: 'ظاهر و برندینگ' },
  { id: 'dashboard', file: 'settings-dashboard', label: 'داشبورد کاربری' },
  { id: 'cart', file: 'settings-cart', label: 'سبد خرید' },
  { id: 'header', file: 'settings-header', label: 'هدر' },
  { id: 'checkout', file: 'settings-checkout', label: 'تسویه حساب' },
  { id: 'legal', file: 'settings-legal', label: 'صفحات قانونی' },
  { id: 'auth', file: 'settings-auth', label: 'ورود / ثبت‌نام' },
  { id: 'otp', file: 'settings-otp', label: 'رمز یکبار مصرف' },
  { id: 'sms', file: 'settings-sms', label: 'سرویس پیامک' },
  { id: 'api', file: 'settings-api', label: 'وب سرویس / API' },
  { id: 'notifications', file: 'settings-notifications', label: 'اعلان‌ها' },
  { id: 'security', file: 'settings-security', label: 'امنیت' },
  { id: 'integrations', file: 'settings-integrations', label: 'یکپارچه‌سازی' },
  { id: 'elementor', file: 'settings-elementor', label: 'ویجت‌های المنتور' },
];

/**
 * Frontend customer dashboard tabs (data-tab on .ps-nav-item).
 */
export const DASHBOARD_TABS = [
  { id: 'overview', file: 'dashboard-overview' },
  { id: 'orders', file: 'dashboard-orders' },
  { id: 'downloads', file: 'dashboard-downloads' },
  { id: 'addresses', file: 'dashboard-addresses' },
  { id: 'account', file: 'dashboard-account' },
  { id: 'wishlist', file: 'dashboard-wishlist' },
  { id: 'notifications', file: 'dashboard-notifications' },
  { id: 'support', file: 'dashboard-support' },
  { id: 'branches', file: 'dashboard-branches' },
];

/**
 * Public PanelShop pages created on activation.
 * `path` is relative to WP_BASE_URL. Override via env FRONTEND_* if needed.
 *
 * ADD NEW FRONTEND URLs HERE ↓
 */
export const FRONTEND_PAGES = [
  {
    file: 'frontend-auth',
    path: '/login/',
    envKey: 'WP_AUTH_URL',
    selector: '#panelshop-auth',
    fullPage: true,
    requireAuth: false,
    description: 'OTP login / register',
  },
  {
    file: 'frontend-cart',
    path: '/cart-panelshop/',
    envKey: 'WP_CART_URL',
    selector: '#panelshop-cart',
    fullPage: true,
    requireAuth: false,
    description: 'Cart (often empty state)',
  },
  {
    file: 'frontend-checkout',
    path: '/checkout-panelshop/',
    envKey: 'WP_CHECKOUT_URL',
    selector: '#panelshop-checkout, .panelshop-checkout',
    fullPage: true,
    requireAuth: true,
    description: '3-step checkout',
  },
  {
    file: 'frontend-dashboard',
    path: '/my-account-panelshop/',
    envKey: 'WP_DASHBOARD_URL',
    selector: '#panelshop-dashboard',
    fullPage: true,
    requireAuth: true,
    description: 'Customer dashboard shell',
  },
  {
    file: 'frontend-terms',
    path: '/terms-panelshop/',
    envKey: 'WP_TERMS_URL',
    selector: '#panelshop-legal',
    fullPage: true,
    requireAuth: false,
    description: 'Terms & conditions',
  },
  {
    file: 'frontend-returns',
    path: '/returns-panelshop/',
    envKey: 'WP_RETURNS_URL',
    selector: '#panelshop-legal',
    fullPage: true,
    requireAuth: false,
    description: 'Returns policy',
  },
  {
    file: 'frontend-thank-you',
    path: '/order-received/',
    envKey: 'WP_THANKYOU_URL',
    selector: '#panelshop-thank-you',
    fullPage: true,
    requireAuth: false,
    description: 'Thank-you / order received',
  },
];

/** WordPress admin entry points for this plugin */
export const ADMIN_ROUTES = {
  /** Top-level PanelShop menu (page=panelshop) */
  pluginDashboard: '/wp-admin/admin.php?page=panelshop',
  /** Fallback login with PanelShop bypass query when hide_wp_login is on */
  wpLogin: '/wp-login.php?panelshop_admin=1',
};

export const SCREENSHOT_DEFAULTS = {
  type: 'png',
  animations: 'disabled',
  /** Slight padding settle after UI interactions */
  settleMs: 400,
  networkIdleTimeoutMs: 15_000,
  fontWaitMs: 3_000,
};
