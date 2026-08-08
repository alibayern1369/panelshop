import Link from 'next/link';

const flows = [
  {
    href: '/login',
    title: 'ورود OTP',
    desc: 'شماره → کد شبیه‌سازی‌شده → ثبت‌نام → ورود',
  },
  {
    href: '/cart',
    title: 'سبد خرید',
    desc: 'تغییر تعداد، حذف آیتم، رفتن به تسویه',
  },
  {
    href: '/checkout',
    title: 'تسویه سه‌مرحله‌ای',
    desc: 'آدرس، ارسال، پرداخت — کاملاً کلیک‌پذیر',
  },
  {
    href: '/account',
    title: 'داشبورد کاربری',
    desc: 'تب‌ها، سفارش‌ها، آدرس، علاقه‌مندی، خروج',
  },
  {
    href: '/thank-you',
    title: 'صفحه تشکر',
    desc: 'نتیجه ثبت سفارش در دمو',
  },
];

export default function HomePage() {
  return (
    <main className="ps-demo-hub" dir="rtl">
      <p style={{ color: '#2563eb', fontWeight: 700, marginBottom: 8 }}>PanelShop Interactive Demo</p>
      <h1 className="ps-demo-hub-brand">پنل‌شاپ</h1>
      <p className="ps-demo-hub-lead">
        دموی تعاملی UI واقعی پلاگین — بدون وردپرس و بدون پیامک. روی دکمه‌ها کلیک کنید، مراحل ورود و
        چک‌اوت را طی کنید، تب‌های داشبورد را عوض کنید.
      </p>
      <div className="ps-demo-hub-actions">
        <Link href="/login" className="ps-btn ps-btn-primary">
          شروع از ورود
        </Link>
        <Link href="/checkout" className="ps-btn ps-btn-ghost">
          برو به تسویه حساب
        </Link>
      </div>
      <div className="ps-demo-hub-grid">
        {flows.map((f) => (
          <Link key={f.href} href={f.href} className="ps-demo-hub-card">
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
