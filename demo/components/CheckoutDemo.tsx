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

  const items = SAMPLE_CART;
  const subtotal = useMemo(() => cartTotal(items), [items]);
  const shipping = SHIPPING_METHODS.find((s) => s.id === shippingId);
  const total = subtotal + (shipping?.price || 0);

  function go(next: 1 | 2 | 3) {
    setError('');
    if (next === 2) {
      if (!firstName.trim() || !lastName.trim() || phone.length < 11) {
        setError('اطلاعات مشتری را کامل کنید');
        return;
      }
      if (!addressId) {
        setError('یک آدرس انتخاب کنید');
        return;
      }
    }
    if (next === 3 && !shippingId) {
      setError('روش ارسال را انتخاب کنید');
      return;
    }
    setStep(next);
  }

  function placeOrder() {
    setError('');
    if (!paymentId) {
      setError('روش پرداخت را انتخاب کنید');
      return;
    }
    router.push('/thank-you');
  }

  return (
    <div id="panelshop-checkout" className="panelshop-checkout ps-page-shell" dir="rtl">
      <div className="ps-demo-page-wrap ps-checkout-wrap">
        <div className="ps-checkout-header">
          <h1 className="ps-checkout-title">تسویه حساب</h1>
          <p className="ps-checkout-subtitle">اطلاعات خود را وارد کنید و سفارش را تکمیل نمایید</p>
        </div>

        <div className="ps-progress-stepper" aria-label="پیشرفت تسویه حساب">
          {[
            { n: 1, label: 'اطلاعات و آدرس' },
            { n: 2, label: 'شیوه ارسال' },
            { n: 3, label: 'بررسی و پرداخت' },
          ].map((s, idx) => (
            <div className="ps-progress-step-wrap" key={s.n}>
              <div className={`ps-progress-step${step === s.n ? ' active' : ''}${step > s.n ? ' done' : ''}`} data-step={s.n}>
                <div className="ps-progress-icon">
                  <span className="ps-demo-step-num">{s.n}</span>
                </div>
                <span className="ps-progress-label">{s.label}</span>
              </div>
              {idx < 2 && <div className={`ps-progress-connector${step > s.n ? ' done' : ''}`} data-after={s.n} />}
            </div>
          ))}
        </div>

        {error && (
          <div className="ps-checkout-error" style={{ display: 'block' }} role="alert">
            {error}
          </div>
        )}

        <div className="ps-checkout-layout">
          <div className="ps-checkout-main">
            {step === 1 && (
              <div className="ps-checkout-step" style={{ display: 'block' }}>
                <div className="ps-card ps-checkout-cart-card">
                  <h2 className="ps-card-title-icon">محصولات سبد خرید</h2>
                  <div className="ps-cart-items-list">
                    {items.map((item) => (
                      <div key={item.id} className="ps-demo-cart-row compact">
                        <div className="ps-demo-cart-thumb">{item.image}</div>
                        <div className="ps-demo-cart-meta">
                          <strong>{item.name}</strong>
                          <span>
                            {item.variant} × {item.qty}
                          </span>
                        </div>
                        <span className="ps-demo-price">{formatToman(item.price * item.qty)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="ps-card">
                  <h2 className="ps-card-title-icon">اطلاعات مشتری</h2>
                  <div className="ps-form-row ps-demo-form-grid">
                    <div className="ps-form-group">
                      <label>نام *</label>
                      <input className="ps-input" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                    </div>
                    <div className="ps-form-group">
                      <label>نام خانوادگی *</label>
                      <input className="ps-input" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                    </div>
                    <div className="ps-form-group">
                      <label>شماره موبایل *</label>
                      <input className="ps-input" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </div>
                    <div className="ps-form-group">
                      <label>ایمیل</label>
                      <input className="ps-input" dir="ltr" placeholder="example@email.com" defaultValue="demo@panelshop.ir" />
                    </div>
                  </div>
                </div>

                <div className="ps-card">
                  <h2 className="ps-card-title-icon">آدرس تحویل</h2>
                  <div className="ps-demo-address-list">
                    {SAMPLE_ADDRESSES.map((addr) => (
                      <label key={addr.id} className={`ps-demo-address-card${addressId === addr.id ? ' selected' : ''}`}>
                        <input
                          type="radio"
                          name="address"
                          checked={addressId === addr.id}
                          onChange={() => setAddressId(addr.id)}
                        />
                        <div>
                          <strong>{addr.label}</strong>
                          <p>
                            {addr.state}، {addr.city} — {addr.full}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="ps-checkout-footer-nav ps-checkout-footer-nav--end">
                  <button type="button" className="ps-btn ps-btn-primary" onClick={() => go(2)}>
                    ادامه به ارسال
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="ps-checkout-step" style={{ display: 'block' }}>
                <div className="ps-card">
                  <h2 className="ps-card-title-icon">شیوه ارسال</h2>
                  <div className="ps-demo-method-list">
                    {SHIPPING_METHODS.map((m) => (
                      <label key={m.id} className={`ps-demo-method-card${shippingId === m.id ? ' selected' : ''}`}>
                        <input type="radio" name="shipping" checked={shippingId === m.id} onChange={() => setShippingId(m.id)} />
                        <div>
                          <strong>{m.name}</strong>
                          <p>{m.desc}</p>
                          <span>{m.time}</span>
                        </div>
                        <em>{m.price === 0 ? 'رایگان' : formatToman(m.price)}</em>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="ps-checkout-footer-nav">
                  <button type="button" className="ps-btn ps-btn-ghost" onClick={() => setStep(1)}>
                    بازگشت
                  </button>
                  <button type="button" className="ps-btn ps-btn-primary" onClick={() => go(3)}>
                    ادامه به پرداخت
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="ps-checkout-step" style={{ display: 'block' }}>
                <div className="ps-card">
                  <h2 className="ps-card-title-icon">روش پرداخت</h2>
                  <div className="ps-demo-method-list">
                    {PAYMENT_METHODS.map((m) => (
                      <label key={m.id} className={`ps-demo-method-card${paymentId === m.id ? ' selected' : ''}`}>
                        <input type="radio" name="payment" checked={paymentId === m.id} onChange={() => setPaymentId(m.id)} />
                        <span className="ps-demo-pay-icon" aria-hidden>
                          {m.icon}
                        </span>
                        <div>
                          <strong>{m.name}</strong>
                          <p>{m.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="ps-checkout-footer-nav">
                  <button type="button" className="ps-btn ps-btn-ghost" onClick={() => setStep(2)}>
                    بازگشت
                  </button>
                  <button type="button" className="ps-btn ps-btn-primary" onClick={placeOrder}>
                    ثبت سفارش و پرداخت
                  </button>
                </div>
              </div>
            )}
          </div>

          <aside className="ps-checkout-sidebar">
            <div className="ps-card">
              <h3>خلاصه سفارش</h3>
              <ul className="ps-demo-summary">
                <li>
                  <span>جمع محصولات</span>
                  <strong>{formatToman(subtotal)}</strong>
                </li>
                <li>
                  <span>هزینه ارسال</span>
                  <strong>{shipping?.price ? formatToman(shipping.price) : '—'}</strong>
                </li>
                <li className="total">
                  <span>مبلغ قابل پرداخت</span>
                  <strong>{formatToman(total)}</strong>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
