# PanelShop

**Persian WooCommerce experience plugin** — OTP login, 3-step checkout, customer dashboard, and a modern RTL admin.

> Live interactive UI demo (same visual system as the plugin):  
> **https://alibayern1369.github.io/panelshop/**

![Checkout](docs/screenshots/checkout.png)

---

## Case study

### Problem

Persian WooCommerce stores often stitch together OTP plugins, custom checkout pages, and a patched My Account area. The result is inconsistent UX, broken RTL, and hard-to-maintain CSS conflicts with themes and Elementor.

### Solution

**PanelShop** is a single WooCommerce-focused plugin that owns the customer journey end-to-end:

| Surface | What users get |
|--------|----------------|
| **Auth** | Mobile OTP login / register with clear steps and fallbacks |
| **Cart & checkout** | Modern RTL cart + guided 3-step checkout (info → shipping → payment) |
| **Dashboard** | Orders, addresses, wishlist, notifications, support — one shell |
| **Admin** | Central settings for branding, OTP/SMS, payments, legal pages, Elementor widgets |
| **Payments** | Native Zarinpal & SnappPay integrations designed for Iranian stores |

The interactive demo on GitHub Pages mirrors the **production UI** (markup + design tokens) so stakeholders can click through the flows without installing WordPress.

### Design principles

- **RTL-first** — layout, forms, and motion designed for Persian reading order  
- **One visual system** — shared tokens (color, radius, type, spacing) across auth, checkout, and dashboard  
- **Guided commerce** — stepper checkout reduces drop-off vs. a single long form  
- **Trust cues** — order summary, security badge, VPN notice, clear payment methods  
- **Elementor-ready** — widgets for storefront builders without reinventing the theme  

### Outcomes (product)

- Replace fragmented “OTP + checkout + my-account” stacks with one coherent plugin  
- Faster storefront QA: demo covers the critical paths before staging deploy  
- Portfolio-ready proof of craft: interaction design, RTL UI, and commerce UX in one package  

### Scope note

The live demo is a **front-end simulation** of PanelShop’s UI (no real SMS, no live gateway). The WordPress plugin in this repository is the production implementation for WooCommerce stores.

---

## Interactive demo

| Path | Flow |
|------|------|
| `/login` | Phone → OTP (any 5 digits / `12345`) → profile → dashboard |
| `/cart` | Quantity controls & checkout CTA |
| `/checkout` | Address → shipping → payment |
| `/account` | Dashboard tabs with sample commerce data |
| `/thank-you` | Order confirmation & timeline |

**Try it:** https://alibayern1369.github.io/panelshop/

### Screenshots

| Auth | Cart |
|:----:|:----:|
| ![Auth](docs/screenshots/login.png) | ![Cart](docs/screenshots/cart.png) |

| Checkout | Dashboard |
|:--------:|:---------:|
| ![Checkout](docs/screenshots/checkout.png) | ![Dashboard](docs/screenshots/account.png) |

---

## Repository layout

```
panelshop/          WordPress plugin (production)
demo/               Interactive Next.js UI demo (GitHub Pages)
docs/screenshots/   Case-study visuals
```

This README intentionally focuses on **product & UX**, not implementation internals.

---

## License

GPL-2.0-or-later (WordPress plugin). See `readme.txt` for WordPress.org-style metadata.
