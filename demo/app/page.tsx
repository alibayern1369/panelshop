import Link from 'next/link';

const flows = [
  { href: '/login', title: 'ورود OTP', desc: 'شماره موبایل، کد تأیید شبیه‌سازی‌شده، تکمیل ثبت‌نام' },
  { href: '/cart', title: 'سبد خرید', desc: 'اقلام، تعداد، جمع و رفتن به تسویه' },
  { href: '/checkout', title: 'تسویه سه‌مرحله‌ای', desc: 'آدرس، ارسال، پرداخت — همان UI افزونه' },
  { href: '/account', title: 'داشبورد کاربری', desc: 'آمار، سفارش‌ها، آدرس، علاقه‌مندی، اعلان' },
  { href: '/thank-you', title: 'صفحه تشکر', desc: 'تایم‌لاین وضعیت و جزئیات سفارش' },
];

export default function HomePage() {
  return (
    <main className="ps-demo-hub" dir="rtl">
      <p style={{ color: 'var(--ps-primary-600)', fontWeight: 700, marginBottom: 8 }}>Interactive UI Demo</p>
      <h1 className="ps-demo-hub-brand">پنل‌شاپ</h1>
      <p className="ps-demo-hub-lead">
        این یک دموی تعاملی از رابط کاربری واقعی افزونه PanelShop است — با همان ساختار بصری ورود، سبد، چک‌اوت و
        داشبورد. پیامک واقعی ارسال نمی‌شود؛ برای تست OTP از کد <b dir="ltr">12345</b> استفاده کنید.
      </p>
      <div className="ps-demo-hub-actions">
        <Link href="/login" className="ps-btn ps-btn-primary">
          شروع تجربه ورود
        </Link>
        <Link href="/checkout" className="ps-btn ps-btn-outline">
          مشاهده تسویه حساب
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
