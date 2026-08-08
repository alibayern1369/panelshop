'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { SAMPLE_CART, cartTotal, formatToman, type CartItem } from '@/lib/demo-data';

function Thumb({ label }: { label: string }) {
  return (
    <div className="ps-cart-item-thumb ps-thumb-placeholder" aria-hidden>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
      </svg>
      <span className="ps-sr-only">{label}</span>
    </div>
  );
}

export function CartDemo() {
  const [items, setItems] = useState<CartItem[]>(SAMPLE_CART);
  const total = useMemo(() => cartTotal(items), [items]);

  function updateQty(id: string, delta: number) {
    setItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: Math.max(0, item.qty + delta) } : item))
        .filter((item) => item.qty > 0)
    );
  }

  return (
    <div id="panelshop-cart" className="panelshop-cart ps-page-shell" dir="rtl">
      <div className="ps-card" style={{ maxWidth: 720, margin: '24px auto' }}>
        <h2 className="ps-card-title">سبد خرید</h2>

        <div id="ps-cart-items" className="ps-cart-items-list">
          {items.length === 0 ? (
            <div className="ps-mini-cart-empty" style={{ padding: '32px 12px', textAlign: 'center' }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
              </svg>
              <p className="ps-loading" style={{ marginTop: 12 }}>
                سبد خرید شما خالی است
              </p>
              <button type="button" className="ps-btn ps-btn-primary" style={{ marginTop: 12 }} onClick={() => setItems(SAMPLE_CART)}>
                افزودن محصولات نمونه
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="ps-cart-item-row" data-key={item.id}>
                <Thumb label={item.name} />
                <div className="ps-cart-item-details">
                  <strong>{item.name}</strong>
                  <p className="ps-cart-item-variant">{item.variant}</p>
                </div>
                <div className="ps-qty-pill">
                  <button type="button" className="ps-qty-btn" aria-label="افزایش" onClick={() => updateQty(item.id, 1)}>
                    +
                  </button>
                  <span>{item.qty.toLocaleString('fa-IR')}</span>
                  <button type="button" className="ps-qty-btn" aria-label="کاهش" onClick={() => updateQty(item.id, -1)}>
                    −
                  </button>
                </div>
                <span className="ps-cart-item-total">{formatToman(item.price * item.qty)}</span>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="ps-cart-footer" style={{ marginTop: 20 }}>
            <div className="ps-cart-total" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontWeight: 700 }}>
              <span>جمع کل:</span>
              <span>{formatToman(total)}</span>
            </div>
            <Link href="/checkout" className="ps-btn ps-btn-primary ps-btn-block">
              ادامه و تسویه حساب
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
