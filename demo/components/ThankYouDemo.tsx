'use client';

import Link from 'next/link';
import { formatToman } from '@/lib/demo-data';

const TIMELINE = ['ثبت سفارش', 'تأیید پرداخت', 'در حال پردازش', 'ارسال شد', 'تحویل شد'];

export function ThankYouDemo() {
  const done = 2;

  return (
    <div id="panelshop-thank-you" className="panelshop-thank-you" dir="rtl">
      <div className="ps-thank-you-wrap">
        <div className="ps-thank-you-hero">
          <div className="ps-success-icon">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
              <path d="M20 6L9 17l-5-5" />
            </svg>
            <div className="ps-pulse-ring" />
          </div>
          <h1>سفارش شما با موفقیت ثبت شد</h1>
          <p>از خرید شما متشکریم. جزئیات سفارش در پایین آمده است.</p>
        </div>

        <div className="ps-thank-you-card">
          <div className="ps-thank-you-banner">
            <div>
              <label>شماره سفارش</label>
              <strong>#1042</strong>
            </div>
            <div>
              <label>تاریخ ثبت</label>
              <strong dir="ltr" style={{ display: 'block', textAlign: 'right' }}>
                1404/05/18 14:32
              </strong>
            </div>
            <div>
              <label>کد پیگیری</label>
              <div className="ps-tracking-row">
                <strong className="ps-tracking-code">PS-1042</strong>
              </div>
            </div>
          </div>

          <div className="ps-thank-you-body">
            <div className="ps-status-timeline" aria-label="وضعیت سفارش">
              {TIMELINE.map((label, i) => {
                const step = i + 1;
                const cls = step < done ? 'done' : step === done ? 'current' : '';
                return (
                  <div key={label} className={`ps-status-step ${cls}`}>
                    <div className="ps-status-dot">
                      {step < done ? (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      ) : (
                        step
                      )}
                    </div>
                    <span>{label}</span>
                  </div>
                );
              })}
            </div>

            <div className="ps-thank-you-details">
              <div className="ps-detail-box">
                <label>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  آدرس تحویل
                </label>
                <p>تهران، خیابان ولیعصر، کوچه گلستان، پلاک ۱۲</p>
              </div>
              <div className="ps-detail-box">
                <label>روش ارسال</label>
                <p>تیپاکس</p>
              </div>
              <div className="ps-detail-box">
                <label>روش پرداخت</label>
                <p>پرداخت آنلاین (زرین‌پال)</p>
              </div>
              <div className="ps-detail-box">
                <label>شماره تماس</label>
                <p dir="ltr" style={{ textAlign: 'right' }}>
                  09123456789
                </p>
              </div>
            </div>

            <div className="ps-thank-you-products">
              <h4>اقلام سفارش</h4>
              <div className="ps-thank-you-product">
                <div className="ps-thumb ps-thumb-placeholder" aria-hidden>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                  </svg>
                </div>
                <div className="ps-thank-you-product-info">
                  <p className="ps-thank-you-product-name">کفش ورزشی کامفی</p>
                  <p className="ps-thank-you-product-qty">تعداد: ۱</p>
                </div>
                <strong className="ps-thank-you-product-price">{formatToman(1890000)}</strong>
              </div>
            </div>

            <div className="ps-thank-you-total">
              <span>مبلغ پرداختی</span>
              <span>{formatToman(1979000)}</span>
            </div>
          </div>
        </div>

        <div className="ps-thank-you-actions" style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 24, flexWrap: 'wrap' }}>
          <Link href="/account" className="ps-btn ps-btn-primary">
            مشاهده پنل کاربری
          </Link>
          <Link href="/" className="ps-btn ps-btn-outline">
            بازگشت به خانه دمو
          </Link>
        </div>
      </div>
    </div>
  );
}
