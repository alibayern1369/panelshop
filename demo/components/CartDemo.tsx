'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { SAMPLE_CART, cartTotal, formatToman, type CartItem } from '@/lib/demo-data';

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

  function remove(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <div id="panelshop-cart" className="panelshop-cart ps-page-shell" dir="rtl">
      <div className="ps-demo-page-wrap">
        <div className="ps-card">
          <h2 className="ps-card-title">سبد خرید</h2>

          {items.length === 0 ? (
            <div className="ps-demo-empty">
              <p>سبد خرید شما خالی است</p>
              <button type="button" className="ps-btn ps-btn-primary" onClick={() => setItems(SAMPLE_CART)}>
                افزودن محصولات نمونه
              </button>
            </div>
          ) : (
            <>
              <div className="ps-cart-items">
                {items.map((item) => (
                  <div key={item.id} className="ps-demo-cart-row">
                    <div className="ps-demo-cart-thumb" aria-hidden>
                      {item.image}
                    </div>
                    <div className="ps-demo-cart-meta">
                      <strong>{item.name}</strong>
                      <span>{item.variant}</span>
                      <span className="ps-demo-price">{formatToman(item.price)}</span>
                    </div>
                    <div className="ps-demo-qty">
                      <button type="button" onClick={() => updateQty(item.id, -1)} aria-label="کاهش">
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button type="button" onClick={() => updateQty(item.id, 1)} aria-label="افزایش">
                        +
                      </button>
                    </div>
                    <button type="button" className="ps-demo-remove" onClick={() => remove(item.id)}>
                      حذف
                    </button>
                  </div>
                ))}
              </div>
              <div className="ps-cart-footer">
                <div className="ps-cart-total">
                  <span>جمع کل:</span>
                  <span>{formatToman(total)}</span>
                </div>
                <Link href="/checkout" className="ps-btn ps-btn-primary ps-btn-block">
                  ادامه و تسویه حساب
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
