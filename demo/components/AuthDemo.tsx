'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEMO_CODE_HINT, saveUser } from '@/lib/demo-data';

type Step = 'phone' | 'otp' | 'register' | 'success';

export function AuthDemo() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '']);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step === 'otp') inputsRef.current[0]?.focus();
  }, [step]);

  function normalizePhone(v: string) {
    return v.replace(/\D/g, '').slice(0, 11);
  }

  function submitPhone() {
    setError('');
    const p = normalizePhone(phone);
    if (p.length < 11 || !p.startsWith('09')) {
      setError('شماره موبایل معتبر وارد کنید (مثال: ۰۹۱۲۳۴۵۶۷۸۹)');
      return;
    }
    setPhone(p);
    setStep('otp');
  }

  function onOtpChange(index: number, value: string) {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 4) inputsRef.current[index + 1]?.focus();
    if (next.every(Boolean) && next.join('').length === 5) {
      verifyOtp(next.join(''));
    }
  }

  function onOtpKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  }

  function verifyOtp(code: string) {
    setError('');
    setLoading(true);
    // Demo: any 5-digit code works (hint shows 12345)
    window.setTimeout(() => {
      setLoading(false);
      if (code.length !== 5) {
        setError('کد ۵ رقمی را کامل وارد کنید');
        return;
      }
      setStep('register');
    }, 600);
  }

  function submitRegister() {
    setError('');
    if (!firstName.trim() || !lastName.trim()) {
      setError('نام و نام خانوادگی الزامی است');
      return;
    }
    saveUser({
      phone,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    });
    setStep('success');
    window.setTimeout(() => router.push('/account'), 1600);
  }

  return (
    <div id="panelshop-auth" className="panelshop-auth ps-page-shell" dir="rtl">
      <div className="ps-auth-bg" />
      <div className="ps-auth-blobs" aria-hidden="true">
        <div className="ps-auth-blob ps-auth-blob-1" />
        <div className="ps-auth-blob ps-auth-blob-2" />
      </div>
      <div className="ps-auth-container">
        <div className="ps-auth-header">
          <div className="ps-auth-logo">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
            </svg>
          </div>
          <h1 className="ps-auth-title">پنل‌شاپ</h1>
          <p className="ps-auth-subtitle">فروشگاه آنلاین شما</p>
        </div>

        <div className="ps-auth-card">
          <div className="ps-auth-steps">
            <div className={`ps-step${step === 'phone' ? ' active' : ''} ${['otp', 'register', 'success'].includes(step) ? 'done' : ''}`}>
              <span>۱</span>
            </div>
            <div className={`ps-step-line${['otp', 'register', 'success'].includes(step) ? ' done' : ''}`} />
            <div className={`ps-step${step === 'otp' ? ' active' : ''} ${['register', 'success'].includes(step) ? 'done' : ''}`}>
              <span>۲</span>
            </div>
            <div className={`ps-step-line${['register', 'success'].includes(step) ? ' done' : ''}`} style={{ display: 'block' }} />
            <div className={`ps-step ps-step-register${step === 'register' || step === 'success' ? ' active' : ''}`} style={{ display: 'flex' }}>
              <span>۳</span>
            </div>
          </div>

          <div className="ps-auth-body">
            {step === 'phone' && (
              <div className="ps-auth-step is-active">
                <div className="ps-step-header">
                  <h2>ورود یا ثبت‌نام</h2>
                  <p>شماره موبایل خود را وارد کنید</p>
                </div>
                <div className="ps-form-group">
                  <label htmlFor="ps-phone">شماره موبایل</label>
                  <div className="ps-input-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
                    </svg>
                    <input
                      id="ps-phone"
                      className="ps-input"
                      type="tel"
                      dir="ltr"
                      maxLength={11}
                      placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                      value={phone}
                      onChange={(e) => setPhone(normalizePhone(e.target.value))}
                      onKeyDown={(e) => e.key === 'Enter' && submitPhone()}
                    />
                  </div>
                </div>
                <button type="button" className="ps-btn ps-btn-primary ps-btn-block" onClick={submitPhone}>
                  ادامه
                </button>
                <div className="ps-info-box">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  <p>
                    در دمو پیامک ارسال نمی‌شود. هر کد ۵ رقمی (مثلاً {DEMO_CODE_HINT}) پذیرفته می‌شود.
                  </p>
                </div>
                {error && (
                  <div className="ps-auth-error" role="alert">
                    {error}
                  </div>
                )}
              </div>
            )}

            {step === 'otp' && (
              <div className="ps-auth-step is-active">
                <button type="button" className="ps-back-btn" onClick={() => setStep('phone')}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                  بازگشت
                </button>
                <div className="ps-step-header">
                  <div className="ps-otp-icon">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
                    </svg>
                  </div>
                  <h2>کد تأیید را وارد کنید</h2>
                  <p>
                    کد تأیید به شماره <strong dir="ltr">{phone}</strong> ارسال شد
                  </p>
                  <span className="ps-new-user-badge" style={{ display: 'inline-flex' }}>
                    حساب جدید برای شما ایجاد می‌شود
                  </span>
                </div>
                <div className="ps-otp-inputs" dir="ltr">
                  {otp.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        inputsRef.current[i] = el;
                      }}
                      className="ps-otp-digit"
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={d}
                      onChange={(e) => onOtpChange(i, e.target.value)}
                      onKeyDown={(e) => onOtpKeyDown(i, e)}
                    />
                  ))}
                </div>
                <div className="ps-dev-code" style={{ display: 'block' }}>
                  کد تست (حالت دمو): {DEMO_CODE_HINT}
                </div>
                <button
                  type="button"
                  className="ps-clear-otp"
                  onClick={() => {
                    setOtp(['', '', '', '', '']);
                    inputsRef.current[0]?.focus();
                  }}
                >
                  پاک کردن کد
                </button>
                {loading && (
                  <div className="ps-loading-indicator" style={{ display: 'flex' }}>
                    <span className="ps-spinner" />
                    در حال بررسی…
                  </div>
                )}
                {error && (
                  <div className="ps-auth-error" role="alert">
                    {error}
                  </div>
                )}
              </div>
            )}

            {step === 'register' && (
              <div className="ps-auth-step is-active">
                <button type="button" className="ps-back-btn" onClick={() => setStep('otp')}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                  بازگشت
                </button>
                <div className="ps-step-header">
                  <h2>تکمیل اطلاعات</h2>
                  <p>نام و نام خانوادگی خود را وارد کنید</p>
                </div>
                <div className="ps-form-group">
                  <label htmlFor="ps-first-name">نام</label>
                  <input
                    id="ps-first-name"
                    className="ps-input"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="نام خود را وارد کنید"
                  />
                </div>
                <div className="ps-form-group">
                  <label htmlFor="ps-last-name">نام خانوادگی</label>
                  <input
                    id="ps-last-name"
                    className="ps-input"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="نام خانوادگی خود را وارد کنید"
                  />
                </div>
                <button type="button" className="ps-btn ps-btn-primary ps-btn-block" onClick={submitRegister}>
                  تکمیل ثبت‌نام و ورود
                </button>
                {error && (
                  <div className="ps-auth-error" role="alert">
                    {error}
                  </div>
                )}
              </div>
            )}

            {step === 'success' && (
              <div className="ps-auth-step is-active">
                <div className="ps-success">
                  <div className="ps-success-icon">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    <div className="ps-pulse-ring" />
                  </div>
                  <h2>ورود موفق!</h2>
                  <p>خوش آمدید! در حال انتقال به پنل کاربری…</p>
                  <p className="ps-success-phone">
                    شماره: <strong dir="ltr">{phone}</strong>
                  </p>
                  <div className="ps-progress-bar">
                    <div className="ps-progress-fill" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <p className="ps-auth-footer">قدرت گرفته از پنل‌شاپ — دموی پورتفolio</p>
      </div>
    </div>
  );
}
