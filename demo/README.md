# PanelShop Interactive Demo

دموی **کلیک‌پذیر** UI پنل‌شاپ (بدون وردپرس / بدون پیامک واقعی).

## صفحات

| مسیر | قابلیت |
|------|--------|
| `/` | هاب ورود به فلوها |
| `/login` | ورود OTP شبیه‌سازی‌شده (هر کد ۵ رقمی، نمونه `12345`) |
| `/cart` | سبد خرید تعاملی |
| `/checkout` | چک‌اوت ۳ مرحله‌ای |
| `/account` | داشبورد با تب‌های کلیک‌پذیر |
| `/thank-you` | صفحه تشکر |

## اجرا محلی

```bash
cd demo
npm install
npm run dev
```

باز کنید: http://localhost:3000

## دیپلوی روی Vercel (پیشنهادی)

1. ریپو را به GitHub بفرستید
2. در Vercel → New Project → همین ریپو
3. **Root Directory** را روی `demo` بگذارید
4. Deploy

یا از CLI:

```bash
cd demo
npx vercel
```

## جایگزین‌ها (اگر Vercel نخواستید)

- **Netlify:** Root = `demo`، build = `npm run build`، publish = `.next` نیست — برای Netlify از `@netlify/plugin-nextjs` استفاده کنید یا `output: 'export'` بگذارید
- **Cloudflare Pages:** با `@cloudflare/next-on-pages` یا static export
- **GitHub Pages:** در `next.config.js` مقدار `output: 'export'` و `basePath` را تنظیم کنید، بعد `npm run build` و پوشه `out` را پابلیش کنید

برای پورتفolio، Vercel ساده‌ترین گزینه برای این اپ Next.js است.
