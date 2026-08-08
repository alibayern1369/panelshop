'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  SAMPLE_ADDRESSES,
  SAMPLE_ORDERS,
  clearUser,
  formatToman,
  loadUser,
  type DemoUser,
  type Order,
} from '@/lib/demo-data';

const TABS = [
  { id: 'overview', label: 'نمای کلی' },
  { id: 'orders', label: 'سفارش‌ها' },
  { id: 'addresses', label: 'آدرس‌ها' },
  { id: 'account', label: 'حساب کاربری' },
  { id: 'wishlist', label: 'علاقه‌مندی‌ها' },
  { id: 'notifications', label: 'اعلان‌ها' },
  { id: 'support', label: 'پشتیبانی' },
  { id: 'logout', label: 'خروج' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function DashboardDemo() {
  const router = useRouter();
  const [user, setUser] = useState<DemoUser | null>(null);
  const [tab, setTab] = useState<TabId>('overview');
  const [orderFilter, setOrderFilter] = useState<'all' | Order['status']>('all');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const u = loadUser();
    if (!u) {
      setUser({ phone: '09123456789', firstName: 'مهمان', lastName: 'دمو' });
    } else {
      setUser(u);
    }
    setReady(true);
  }, []);

  if (!ready || !user) {
    return (
      <div className="ps-demo-page-wrap" dir="rtl">
        <p className="ps-loading">در حال بارگذاری…</p>
      </div>
    );
  }

  const displayName = `${user.firstName} ${user.lastName}`.trim();
  const filteredOrders =
    orderFilter === 'all' ? SAMPLE_ORDERS : SAMPLE_ORDERS.filter((o) => o.status === orderFilter);

  function logout() {
    clearUser();
    router.push('/login');
  }

  return (
    <div id="panelshop-dashboard" className="panelshop-dashboard ps-page-shell" dir="rtl">
      <div className="ps-dashboard-layout">
        <div className="ps-dashboard-shell">
          <div className="ps-dashboard-inner">
            <aside className="ps-dashboard-sidebar">
              <div className="ps-user-info">
                <div className="ps-avatar">{displayName.slice(0, 1)}</div>
                <div>
                  <strong>{displayName}</strong>
                  <span dir="ltr">{user.phone}</span>
                </div>
              </div>
              <nav className="ps-dashboard-nav">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`ps-nav-item${tab === t.id ? ' active' : ''}${t.id === 'logout' ? ' ps-logout-tab' : ''}`}
                    onClick={() => (t.id === 'logout' ? setTab('logout') : setTab(t.id))}
                  >
                    {t.label}
                  </button>
                ))}
              </nav>
            </aside>

            <main className="ps-dashboard-content">
              <div className="ps-tab-stage">
                {tab === 'overview' && (
                  <div className="ps-tab-panel active">
                    <div className="ps-welcome-banner">
                      <h2>سلام {user.firstName}!</h2>
                      <p>به پنل کاربری خوش آمدید — این یک دموی تعاملی است</p>
                    </div>
                    <div className="ps-stats-grid">
                      <button type="button" className="ps-stat-card" onClick={() => setTab('orders')}>
                        <div className="ps-stat-content">
                          <span className="ps-stat-value">۱</span>
                          <span className="ps-stat-label">سفارش‌های جاری</span>
                        </div>
                      </button>
                      <button type="button" className="ps-stat-card" onClick={() => setTab('orders')}>
                        <div className="ps-stat-content">
                          <span className="ps-stat-value">۱</span>
                          <span className="ps-stat-label">تحویل‌شده</span>
                        </div>
                      </button>
                      <div className="ps-stat-card">
                        <div className="ps-stat-content">
                          <span className="ps-stat-value">{formatToman(3025000)}</span>
                          <span className="ps-stat-label">کل مبلغ خرید</span>
                        </div>
                      </div>
                      <button type="button" className="ps-stat-card" onClick={() => setTab('wishlist')}>
                        <div className="ps-stat-content">
                          <span className="ps-stat-value">۳</span>
                          <span className="ps-stat-label">علاقه‌مندی‌ها</span>
                        </div>
                      </button>
                    </div>
                    <div className="ps-section-card">
                      <h3>خریدهای قبلی</h3>
                      <div className="ps-demo-recent">
                        {SAMPLE_ORDERS.slice(0, 2).map((o) => (
                          <div key={o.id} className="ps-demo-order-card">
                            <strong>{o.id}</strong>
                            <span>{o.items}</span>
                            <em>{formatToman(o.total)}</em>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'orders' && (
                  <div className="ps-tab-panel active">
                    <h1 className="ps-page-title">سفارش‌های من</h1>
                    <div className="ps-filter-tabs">
                      {(
                        [
                          ['all', 'همه'],
                          ['processing', 'در حال پردازش'],
                          ['completed', 'تکمیل‌شده'],
                          ['cancelled', 'لغو‌شده'],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          className={`ps-filter-tab${orderFilter === id ? ' active' : ''}`}
                          onClick={() => setOrderFilter(id)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <div className="ps-orders-list">
                      {filteredOrders.map((o) => (
                        <div key={o.id} className="ps-demo-order-card row">
                          <div>
                            <strong>{o.id}</strong>
                            <p>{o.items}</p>
                            <span>{o.date}</span>
                          </div>
                          <div className="ps-demo-order-side">
                            <span className={`ps-demo-badge ${o.status}`}>{o.statusLabel}</span>
                            <em>{formatToman(o.total)}</em>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === 'addresses' && (
                  <div className="ps-tab-panel active">
                    <h1 className="ps-page-title">آدرس‌ها</h1>
                    <div className="ps-demo-address-list">
                      {SAMPLE_ADDRESSES.map((a) => (
                        <div key={a.id} className="ps-demo-address-card static">
                          <div>
                            <strong>{a.label}</strong>
                            <p>
                              {a.state}، {a.city} — {a.full}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === 'account' && (
                  <div className="ps-tab-panel active">
                    <h1 className="ps-page-title">حساب کاربری</h1>
                    <div className="ps-card ps-demo-account-form">
                      <div className="ps-form-group">
                        <label>نام</label>
                        <input className="ps-input" defaultValue={user.firstName} />
                      </div>
                      <div className="ps-form-group">
                        <label>نام خانوادگی</label>
                        <input className="ps-input" defaultValue={user.lastName} />
                      </div>
                      <div className="ps-form-group">
                        <label>موبایل</label>
                        <input className="ps-input" dir="ltr" defaultValue={user.phone} readOnly />
                      </div>
                      <button type="button" className="ps-btn ps-btn-primary">
                        ذخیره تغییرات (دمو)
                      </button>
                    </div>
                  </div>
                )}

                {tab === 'wishlist' && (
                  <div className="ps-tab-panel active">
                    <h1 className="ps-page-title">علاقه‌مندی‌ها</h1>
                    <div className="ps-demo-wishlist">
                      {['کفش رانینگ سبک', 'کیف دوشی چرم', 'ساعت هوشمند'].map((name) => (
                        <div key={name} className="ps-demo-wish-card">
                          <strong>{name}</strong>
                          <button type="button" className="ps-btn ps-btn-primary">
                            افزودن به سبد
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === 'notifications' && (
                  <div className="ps-tab-panel active">
                    <h1 className="ps-page-title">اعلان‌ها</h1>
                    <div className="ps-demo-notifs">
                      <div className="ps-demo-notif">
                        <strong>سفارش شما ارسال شد</strong>
                        <p>سفارش PS-1042 تحویل پست شد.</p>
                      </div>
                      <div className="ps-demo-notif">
                        <strong>تخفیف ویژه اعضا</strong>
                        <p>تا پایان هفته ۱۵٪ تخفیف روی محصولات ورزشی.</p>
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'support' && (
                  <div className="ps-tab-panel active">
                    <h1 className="ps-page-title">پشتیبانی</h1>
                    <div className="ps-card">
                      <h3>پشتیبانی فروشگاه</h3>
                      <p>شنبه تا پنج‌شنبه، ۹ تا ۱۸</p>
                      <p dir="ltr">0935 880 7027</p>
                    </div>
                  </div>
                )}

                {tab === 'logout' && (
                  <div className="ps-tab-panel active">
                    <h1 className="ps-page-title">خروج</h1>
                    <div className="ps-card">
                      <p>از حساب دمو خارج می‌شوید؟</p>
                      <button type="button" className="ps-btn ps-btn-primary" onClick={logout}>
                        خروج از حساب
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
