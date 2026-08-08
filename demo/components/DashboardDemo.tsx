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

const NAV = [
  {
    id: 'overview',
    label: 'نمای کلی',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    id: 'orders',
    label: 'سفارش‌ها',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
      </svg>
    ),
  },
  {
    id: 'addresses',
    label: 'آدرس‌ها',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
  {
    id: 'account',
    label: 'حساب کاربری',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    id: 'wishlist',
    label: 'علاقه‌مندی‌ها',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
      </svg>
    ),
  },
  {
    id: 'notifications',
    label: 'اعلان‌ها',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 01-3.46 0" />
      </svg>
    ),
  },
  {
    id: 'support',
    label: 'پشتیبانی',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  },
] as const;

type TabId = (typeof NAV)[number]['id'] | 'logout';

const STATUS_CLASS: Record<Order['status'], string> = {
  processing: 'processing',
  completed: 'completed',
  cancelled: 'cancelled',
};

export function DashboardDemo() {
  const router = useRouter();
  const [user, setUser] = useState<DemoUser | null>(null);
  const [tab, setTab] = useState<TabId>('overview');
  const [orderFilter, setOrderFilter] = useState<'all' | Order['status']>('all');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(loadUser() || { phone: '09123456789', firstName: 'علی', lastName: 'دلاور' });
    setReady(true);
  }, []);

  if (!ready || !user) {
    return (
      <div className="panelshop-dashboard ps-page-shell" dir="rtl">
        <p className="ps-loading" style={{ padding: 40, textAlign: 'center' }}>
          در حال بارگذاری…
        </p>
      </div>
    );
  }

  const displayName = `${user.firstName} ${user.lastName}`.trim();
  const filtered = orderFilter === 'all' ? SAMPLE_ORDERS : SAMPLE_ORDERS.filter((o) => o.status === orderFilter);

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
                {NAV.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`ps-nav-item${tab === item.id ? ' active' : ''}`}
                    data-tab={item.id}
                    onClick={() => setTab(item.id)}
                  >
                    {item.icon}
                    {item.label}
                    {item.id === 'notifications' && (
                      <span className="ps-badge" style={{ display: 'inline-flex' }}>
                        ۲
                      </span>
                    )}
                  </button>
                ))}
                <button type="button" className={`ps-nav-item ps-logout-tab${tab === 'logout' ? ' active' : ''}`} onClick={() => setTab('logout')}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  خروج
                </button>
              </nav>
            </aside>

            <main className="ps-dashboard-content">
              <div className="ps-tab-stage">
                {tab === 'overview' && (
                  <div className="ps-tab-panel active" id="ps-tab-overview">
                    <div className="ps-welcome-banner">
                      <h2>سلام {user.firstName}!</h2>
                      <p>به پنل کاربری خوش آمدید</p>
                    </div>
                    <div className="ps-stats-grid">
                      <button type="button" className="ps-stat-card" onClick={() => setTab('orders')}>
                        <div className="ps-stat-icon pending">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                          </svg>
                        </div>
                        <div className="ps-stat-content">
                          <span className="ps-stat-value">۱</span>
                          <span className="ps-stat-label">سفارش‌های جاری</span>
                        </div>
                      </button>
                      <button type="button" className="ps-stat-card" onClick={() => setTab('orders')}>
                        <div className="ps-stat-icon orders">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                            <polyline points="22 4 12 14.01 9 11.01" />
                          </svg>
                        </div>
                        <div className="ps-stat-content">
                          <span className="ps-stat-value">۱</span>
                          <span className="ps-stat-label">سفارش‌های تحویل‌شده</span>
                        </div>
                      </button>
                      <div className="ps-stat-card">
                        <div className="ps-stat-icon spent">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="12" y1="1" x2="12" y2="23" />
                            <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                          </svg>
                        </div>
                        <div className="ps-stat-content">
                          <span className="ps-stat-value">{formatToman(3025000)}</span>
                          <span className="ps-stat-label">کل مبلغ خرید</span>
                        </div>
                      </div>
                      <button type="button" className="ps-stat-card" onClick={() => setTab('wishlist')}>
                        <div className="ps-stat-icon wishlist">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                          </svg>
                        </div>
                        <div className="ps-stat-content">
                          <span className="ps-stat-value">۳</span>
                          <span className="ps-stat-label">علاقه‌مندی‌ها</span>
                        </div>
                      </button>
                    </div>
                    <div className="ps-section-card">
                      <h3>خریدهای قبلی</h3>
                      <div className="ps-orders-list">
                        {SAMPLE_ORDERS.slice(0, 2).map((o) => (
                          <div key={o.id} className="ps-order-card">
                            <div className="ps-order-card-inner">
                              <div className="ps-order-header">
                                <span className="ps-order-number">سفارش #{o.id.replace('PS-', '')}</span>
                                <span className={`ps-status-badge ${STATUS_CLASS[o.status]}`}>{o.statusLabel}</span>
                              </div>
                              <p style={{ fontSize: 13, color: 'var(--ps-surface-400)', margin: 0 }}>
                                {o.date} — {o.items}
                              </p>
                              <div className="ps-order-card-footer">
                                <span style={{ fontSize: 12, color: 'var(--ps-surface-500)' }}>مبلغ کل</span>
                                <span style={{ fontWeight: 800, color: 'var(--ps-primary-600)' }}>{formatToman(o.total)}</span>
                              </div>
                            </div>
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
                      {filtered.length === 0 ? (
                        <p className="ps-loading">سفارشی یافت نشد</p>
                      ) : (
                        filtered.map((o) => (
                          <div key={o.id} className="ps-order-card">
                            <div className="ps-order-card-inner">
                              <div className="ps-order-header">
                                <span className="ps-order-number">سفارش #{o.id.replace('PS-', '')}</span>
                                <span className={`ps-status-badge ${STATUS_CLASS[o.status]}`}>{o.statusLabel}</span>
                              </div>
                              <p style={{ fontSize: 13, color: 'var(--ps-surface-400)', margin: 0 }}>
                                {o.date} — {o.items}
                              </p>
                              <div className="ps-order-card-footer">
                                <span style={{ fontSize: 12, color: 'var(--ps-surface-500)' }}>مبلغ کل</span>
                                <span style={{ fontWeight: 800, color: 'var(--ps-primary-600)' }}>{formatToman(o.total)}</span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {tab === 'addresses' && (
                  <div className="ps-tab-panel active">
                    <h1 className="ps-page-title">آدرس‌ها</h1>
                    <div className="ps-address-radio-list">
                      {SAMPLE_ADDRESSES.map((a) => (
                        <div key={a.id} className="ps-address-radio-card static selected">
                          <div className="ps-address-radio-body" style={{ padding: 4 }}>
                            <div className="ps-address-radio-head">
                              <strong>{a.label}</strong>
                            </div>
                            <p className="ps-address-text">
                              {a.state}، {a.city}، {a.full}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button type="button" className="ps-add-address-btn" style={{ marginTop: 12 }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      افزودن آدرس جدید
                    </button>
                  </div>
                )}

                {tab === 'account' && (
                  <div className="ps-tab-panel active">
                    <h1 className="ps-page-title">حساب کاربری</h1>
                    <div className="ps-card" style={{ maxWidth: 480 }}>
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
                        ذخیره تغییرات
                      </button>
                    </div>
                  </div>
                )}

                {tab === 'wishlist' && (
                  <div className="ps-tab-panel active">
                    <h1 className="ps-page-title">علاقه‌مندی‌ها</h1>
                    <div className="ps-wishlist-grid" style={{ display: 'grid', gap: 12 }}>
                      {['کفش رانینگ سبک', 'کیف دوشی چرم', 'ساعت هوشمند'].map((name) => (
                        <div key={name} className="ps-wishlist-item">
                          <div className="ps-wishlist-thumb ps-thumb-placeholder" aria-hidden>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                            </svg>
                          </div>
                          <div className="ps-wishlist-item-info">
                            <strong>{name}</strong>
                            <span>{formatToman(890000)}</span>
                            <button type="button" className="ps-btn ps-btn-primary">
                              مشاهده محصول
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === 'notifications' && (
                  <div className="ps-tab-panel active">
                    <h1 className="ps-page-title">اعلان‌ها</h1>
                    <div className="ps-notifications-list" style={{ display: 'grid', gap: 10 }}>
                      <div className="ps-notification-card unread">
                        <span className="ps-notif-unread-dot" aria-hidden />
                        <div className="ps-notification-card-body">
                          <strong>سفارش شما ارسال شد</strong>
                          <p className="ps-notif-message">سفارش PS-1042 تحویل پست شد.</p>
                          <span className="ps-notif-time">۲ ساعت پیش</span>
                        </div>
                      </div>
                      <div className="ps-notification-card is-read">
                        <div className="ps-notification-card-body">
                          <strong>تخفیف ویژه اعضا</strong>
                          <p className="ps-notif-message">تا پایان هفته ۱۵٪ تخفیف روی محصولات ورزشی.</p>
                          <span className="ps-notif-time">دیروز</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'support' && (
                  <div className="ps-tab-panel active">
                    <h1 className="ps-page-title">پشتیبانی</h1>
                    <div className="ps-card">
                      <h3>پشتیبانی فروشگاه</h3>
                      <p>برای پیگیری سفارش یا سوالات با ما در تماس باشید</p>
                      <p>شنبه تا پنج‌شنبه، ۹ تا ۱۸</p>
                      <p dir="ltr">0935 880 7027</p>
                    </div>
                  </div>
                )}

                {tab === 'logout' && (
                  <div className="ps-tab-panel active">
                    <h1 className="ps-page-title">خروج</h1>
                    <div className="ps-card">
                      <p>آیا می‌خواهید از حساب کاربری خارج شوید؟</p>
                      <button
                        type="button"
                        className="ps-btn ps-btn-primary"
                        onClick={() => {
                          clearUser();
                          router.push('/login');
                        }}
                      >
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
