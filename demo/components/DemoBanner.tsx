'use client';

import Link from 'next/link';

export function DemoBanner() {
  return (
    <div className="ps-demo-banner" role="status">
      <span>
        <strong>دموی تعاملی پنل‌شاپ</strong>
        {' — '}
        ورود شبیه‌سازی‌شده است؛ پیامک واقعی ارسال نمی‌شود. کد نمونه:{' '}
        <b dir="ltr">12345</b>
      </span>
      <nav className="ps-demo-banner-nav">
        <Link href="/">خانه</Link>
        <Link href="/login">ورود</Link>
        <Link href="/cart">سبد</Link>
        <Link href="/checkout">تسویه</Link>
        <Link href="/account">حساب</Link>
      </nav>
    </div>
  );
}
