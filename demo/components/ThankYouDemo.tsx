'use client';

import Link from 'next/link';

export function ThankYouDemo() {
  return (
    <div id="panelshop-thank-you" className="panelshop-thank-you ps-page-shell" dir="rtl">
      <div className="ps-demo-page-wrap">
        <div className="ps-card ps-demo-thankyou">
          <div className="ps-success-icon">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <h1>سفارش شما با موفقیت ثبت شد</h1>
          <p>از خرید شما متشکریم. این صفحه بخشی از دموی تعاملی پنل‌شاپ است.</p>
          <div className="ps-demo-order-meta">
            <div>
              <span>کد پیگیری</span>
              <strong dir="ltr">PS-1042</strong>
            </div>
            <div>
              <span>مبلغ</span>
              <strong>۲٬۲۶۹٬۰۰۰ تومان</strong>
            </div>
          </div>
          <div className="ps-demo-thankyou-actions">
            <Link href="/account" className="ps-btn ps-btn-primary">
              مشاهده پنل کاربری
            </Link>
            <Link href="/cart" className="ps-btn ps-btn-ghost">
              بازگشت به سبد
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
