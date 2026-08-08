'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  PAYMENT_METHODS,
  SAMPLE_ADDRESSES,
  SAMPLE_CART,
  SHIPPING_METHODS,
  cartTotal,
  formatToman,
  loadUser,
} from '@/lib/demo-data';

function OrderSummary({
  suffix = '',
  subtotal,
  shippingLabel,
  total,
}: {
  suffix?: string;
  subtotal: number;
  shippingLabel: string;
  total: number;
}) {
  return (
    <div className="ps-card ps-order-summary">
      <div className="ps-summary-header">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
        خلاصه سفارش
      </div>
      <div className="ps-summary-body">
        <div className="ps-summary-items-scroll" id={`ps-summary-items${suffix}`}>
          {SAMPLE_CART.map((item) => (
            <div key={item.id} className="ps-cart-item-row" style={{ padding: '8px 0' }}>
              <div className="ps-cart-item-thumb ps-thumb-placeholder" aria-hidden>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                </svg>
              </div>
              <div className="ps-cart-item-details">
                <strong>{item.name}</strong>
                <p className="ps-cart-item-variant">
                  {item.variant} × {item.qty.toLocaleString('fa-IR')}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="ps-coupon-form">
          <div className="ps-coupon-input-wrap">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
              <line x1="7" y1="7" x2="7.01" y2="7" />
            </svg>
            <input type="text" className="ps-input ps-coupon-code-input" placeholder="کد تخفیف" />
          </div>
          <button type="button" className="ps-btn ps-btn-primary ps-apply-coupon-btn">
            اعمال
          </button>
        </div>

        <div className="ps-summary-totals">
          <div className="ps-summary-row">
            <span>جمع محصولات</span>
            <span>{formatToman(subtotal)}</span>
          </div>
          <div className="ps-summary-row">
            <span>هزینه ارسال</span>
            <span>{shippingLabel}</span>
          </div>
          <div className="ps-summary-total">
            <span>مبلغ قابل پرداخت</span>
            <span>{formatToman(total)}</span>
          </div>
        </div>

        <div className="ps-security-badge">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <p>تمامی اطلاعات شما رمزنگاری شده و محفوظ است</p>
        </div>
      </div>
    </div>
  );
}

function MethodIcon() {
  return (
    <span className="ps-method-icon-wrap" aria-hidden>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="1" y="3" width="15" height="13" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    </span>
  );
}

export function CheckoutDemo() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [addressId, setAddressId] = useState(SAMPLE_ADDRESSES[0].id);
  const [shippingId, setShippingId] = useState(SHIPPING_METHODS[0].id);
  const [paymentId, setPaymentId] = useState(PAYMENT_METHODS[0].id);
  const [firstName, setFirstName] = useState('علی');
  const [lastName, setLastName] = useState('دلاور');
  const [phone, setPhone] = useState('09123456789');
  const [error, setError] = useState('');

  useEffect(() => {
    const user = loadUser();
    if (!user) return;
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setPhone(user.phone);
  }, []);

  const subtotal = useMemo(() => cartTotal(SAMPLE_CART), []);
  const shipping = SHIPPING_METHODS.find((s) => s.id === shippingId);
  const shippingCost = shipping?.price ?? 0;
  const total = subtotal + shippingCost;
  const shippingLabel = !shipping ? '—' : shippingCost === 0 ? 'رایگان' : formatToman(shippingCost);

  function go(next: 1 | 2 | 3) {
    setError('');
    if (next === 2 && (!firstName.trim() || !lastName.trim() || phone.length < 11 || !addressId)) {
      setError('لطفاً اطلاعات مشتری و آدرس تحویل را کامل کنید');
      return;
    }
    if (next === 3 && !shippingId) {
      setError('روش ارسال را انتخاب کنید');
      return;
    }
    setStep(next);
  }

  return (
    <div id="panelshop-checkout" className="panelshop-checkout ps-page-shell" dir="rtl">
      <div className="ps-checkout-header">
        <h1 className="ps-checkout-title">تسویه حساب</h1>
        <p className="ps-checkout-subtitle">اطلاعات خود را وارد کنید و سفارش را تکمیل نمایید</p>
      </div>

      <div className="ps-progress-stepper" id="ps-progress-stepper" aria-label="پیشرفت تسویه حساب">
        {[
          { n: 1 as const, label: 'اطلاعات و آدرس', icon: 'user' },
          { n: 2 as const, label: 'شیوه ارسال', icon: 'truck' },
          { n: 3 as const, label: 'بررسی و پرداخت', icon: 'card' },
        ].map((s, idx) => (
          <div className="ps-progress-step-wrap" key={s.n}>
            <div className={`ps-progress-step${step === s.n ? ' active' : ''}${step > s.n ? ' done' : ''}`} data-step={s.n}>
              <div className="ps-progress-icon">
                {step > s.n ? (
                  <svg className="ps-icon-check" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                ) : (
                  <svg className="ps-icon-step" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    {s.icon === 'user' && (
                      <>
                        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </>
                    )}
                    {s.icon === 'truck' && (
                      <>
                        <rect x="1" y="3" width="15" height="13" />
                        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                        <circle cx="5.5" cy="18.5" r="2.5" />
                        <circle cx="18.5" cy="18.5" r="2.5" />
                      </>
                    )}
                    {s.icon === 'card' && (
                      <>
                        <rect x="1" y="4" width="22" height="16" rx="2" />
                        <line x1="1" y1="10" x2="23" y2="10" />
                      </>
                    )}
                  </svg>
                )}
              </div>
              <span className="ps-progress-label">{s.label}</span>
            </div>
            {idx < 2 && <div className={`ps-progress-connector${step > s.n ? ' done' : ''}`} data-after={s.n} />}
          </div>
        ))}
      </div>

      {error && (
        <div id="ps-checkout-error" className="ps-checkout-error" style={{ display: 'block' }} role="alert">
          {error}
        </div>
      )}

      {step === 1 && (
        <div className="ps-checkout-step" id="ps-checkout-step-1" data-step="1" style={{ display: 'block' }}>
          <div className="ps-checkout-layout">
            <div className="ps-checkout-main">
              <div className="ps-card ps-checkout-cart-card">
                <h2 className="ps-card-title-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                  </svg>
                  محصولات سبد خرید
                </h2>
                <div className="ps-cart-items-list">
                  {SAMPLE_CART.map((item) => (
                    <div key={item.id} className="ps-cart-item-row">
                      <div className="ps-cart-item-thumb ps-thumb-placeholder" aria-hidden>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                        </svg>
                      </div>
                      <div className="ps-cart-item-details">
                        <strong>{item.name}</strong>
                        <p className="ps-cart-item-variant">{item.variant}</p>
                      </div>
                      <div className="ps-qty-pill">
                        <span>{item.qty.toLocaleString('fa-IR')}</span>
                      </div>
                      <span className="ps-cart-item-total">{formatToman(item.price * item.qty)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ps-card">
                <h2 className="ps-card-title-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  اطلاعات مشتری
                </h2>
                <div className="ps-form-row">
                  <div className="ps-form-group">
                    <label htmlFor="ps-billing-first-name">
                      نام <span className="ps-required">*</span>
                    </label>
                    <input id="ps-billing-first-name" className="ps-input" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                  </div>
                  <div className="ps-form-group">
                    <label htmlFor="ps-billing-last-name">
                      نام خانوادگی <span className="ps-required">*</span>
                    </label>
                    <input id="ps-billing-last-name" className="ps-input" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                  </div>
                  <div className="ps-form-group">
                    <label htmlFor="ps-billing-phone">
                      شماره موبایل <span className="ps-required">*</span>
                    </label>
                    <input id="ps-billing-phone" className="ps-input" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                  <div className="ps-form-group">
                    <label htmlFor="ps-billing-email">ایمیل</label>
                    <input id="ps-billing-email" className="ps-input" dir="ltr" defaultValue="demo@panelshop.ir" />
                  </div>
                </div>
              </div>

              <div className="ps-card" id="ps-address-card">
                <h2 className="ps-card-title-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  آدرس تحویل
                </h2>
                <div className="ps-address-radio-list">
                  {SAMPLE_ADDRESSES.map((addr) => (
                    <div
                      key={addr.id}
                      className={`ps-address-radio-card${addressId === addr.id ? ' selected' : ''}`}
                      onClick={() => setAddressId(addr.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && setAddressId(addr.id)}
                    >
                      <label className="ps-address-radio-label">
                        <input
                          type="radio"
                          name="ps-saved-address"
                          className="ps-radio-input"
                          checked={addressId === addr.id}
                          onChange={() => setAddressId(addr.id)}
                        />
                        <div className="ps-address-radio-body">
                          <div className="ps-address-radio-head">
                            <strong>{addr.label}</strong>
                          </div>
                          <p className="ps-address-text">
                            {addr.state}، {addr.city}، {addr.full}
                          </p>
                          <p className="ps-address-meta">کد پستی: — | تلفن: {phone}</p>
                        </div>
                      </label>
                    </div>
                  ))}
                </div>
                <button type="button" className="ps-add-address-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  افزودن آدرس جدید
                </button>
              </div>

              <div className="ps-card">
                <div className="ps-form-group" style={{ marginBottom: 0 }}>
                  <label className="ps-notes-label" htmlFor="ps-order-notes">
                    یادداشت سفارش (اختیاری)
                  </label>
                  <textarea id="ps-order-notes" className="ps-input ps-textarea" rows={3} placeholder="در صورت نیاز، توضیحات خود را بنویسید..." />
                </div>
              </div>

              <div className="ps-checkout-footer-nav ps-checkout-footer-nav--end">
                <button type="button" className="ps-btn ps-btn-primary" onClick={() => go(2)}>
                  <span className="ps-btn-text">ادامه</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="ps-checkout-sidebar">
              <OrderSummary subtotal={subtotal} shippingLabel="—" total={subtotal} />
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="ps-checkout-step" style={{ display: 'block' }}>
          <div className="ps-checkout-layout">
            <div className="ps-checkout-main">
              <div className="ps-card">
                <h2 className="ps-card-title-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="1" y="3" width="15" height="13" />
                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                    <circle cx="5.5" cy="18.5" r="2.5" />
                    <circle cx="18.5" cy="18.5" r="2.5" />
                  </svg>
                  انتخاب شیوه ارسال
                </h2>
                <div className="ps-method-options">
                  {SHIPPING_METHODS.map((m) => (
                    <label key={m.id} className={`ps-method-option${shippingId === m.id ? ' selected' : ''}`} data-id={m.id}>
                      <input
                        type="radio"
                        name="ps-shipping"
                        className="ps-radio-input"
                        checked={shippingId === m.id}
                        onChange={() => setShippingId(m.id)}
                      />
                      <MethodIcon />
                      <div className="ps-method-body">
                        <strong>{m.name}</strong>
                        <span>{m.desc}</span>
                      </div>
                      <div className="ps-method-aside">
                        <div className={`ps-method-price${m.price <= 0 ? ' is-free' : ''}`}>
                          {m.price <= 0 ? 'رایگان' : formatToman(m.price)}
                        </div>
                        <div className="ps-method-time">{m.time}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              <div className="ps-checkout-footer-nav">
                <button type="button" className="ps-btn ps-btn-outline" onClick={() => setStep(1)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                  <span className="ps-btn-text">مرحله قبل</span>
                </button>
                <button type="button" className="ps-btn ps-btn-primary" onClick={() => go(3)}>
                  <span className="ps-btn-text">ادامه</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="ps-checkout-sidebar">
              <OrderSummary suffix="-2" subtotal={subtotal} shippingLabel={shippingLabel} total={total} />
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="ps-checkout-step" style={{ display: 'block' }}>
          <div className="ps-checkout-layout">
            <div className="ps-checkout-main">
              <div className="ps-card">
                <h2 className="ps-card-title-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="1" y="4" width="22" height="16" rx="2" />
                    <line x1="1" y1="10" x2="23" y2="10" />
                  </svg>
                  روش پرداخت
                </h2>
                <div className="ps-method-options">
                  {PAYMENT_METHODS.map((m) => (
                    <label key={m.id} className={`ps-method-option${paymentId === m.id ? ' selected' : ''}`}>
                      <input
                        type="radio"
                        name="ps-payment"
                        className="ps-radio-input"
                        checked={paymentId === m.id}
                        onChange={() => setPaymentId(m.id)}
                      />
                      <MethodIcon />
                      <div className="ps-method-body">
                        <strong>{m.name}</strong>
                        <span>{m.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="ps-card">
                <h2 className="ps-card-title-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  مرور نهایی سفارش
                </h2>
                <div className="ps-order-review">
                  <p>
                    <strong>
                      {firstName} {lastName}
                    </strong>{' '}
                    — <span dir="ltr">{phone}</span>
                  </p>
                  <p>{SAMPLE_ADDRESSES.find((a) => a.id === addressId)?.full}</p>
                  <p>
                    ارسال: {shipping?.name} | پرداخت: {PAYMENT_METHODS.find((p) => p.id === paymentId)?.name}
                  </p>
                </div>
              </div>

              <label className="ps-terms-label" htmlFor="ps-terms-agree">
                <input type="checkbox" id="ps-terms-agree" className="ps-checkbox" defaultChecked />
                <span>
                  با <strong>شرایط و قوانین فروشگاه</strong> و <strong>سیاست بازگشت کالا</strong> موافقم
                </span>
              </label>

              <div className="ps-checkout-vpn-notice" role="alert">
                <div className="ps-checkout-vpn-notice__body">
                  <strong className="ps-checkout-vpn-notice__title">توجه</strong>
                  <p className="ps-checkout-vpn-notice__text">قبل از پرداخت، از خاموش بودن VPN خود مطمئن شوید.</p>
                </div>
              </div>

              <div className="ps-checkout-footer-nav">
                <button type="button" className="ps-btn ps-btn-outline" onClick={() => setStep(2)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                  <span className="ps-btn-text">مرحله قبل</span>
                </button>
                <button type="button" className="ps-btn ps-btn-accent" onClick={() => router.push('/thank-you')}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                  <span className="ps-btn-text">پرداخت و ثبت سفارش</span>
                </button>
              </div>
            </div>
            <div className="ps-checkout-sidebar">
              <OrderSummary suffix="-3" subtotal={subtotal} shippingLabel={shippingLabel} total={total} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
