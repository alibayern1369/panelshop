import type { Metadata } from 'next';
import { DemoBanner } from '@/components/DemoBanner';
import './globals.css';

export const metadata: Metadata = {
  title: 'پنل‌شاپ | دموی تعاملی',
  description: 'دموی کلیک‌پذیر ورود OTP، سبد، چک‌اوت سه‌مرحله‌ای و داشبورد کاربری پنل‌شاپ',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <DemoBanner />
        {children}
      </body>
    </html>
  );
}
