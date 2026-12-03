# 🥚 EggCellent (EggSell Shop)

A beautiful, responsive, **static** e-commerce site for selling fresh farm eggs — no backend, no build step, no npm packages. Customers order on a mobile-friendly page with a live 3D stock display; orders are sent to the seller over **WhatsApp**. A separate **admin panel** manages stock and shows sales.

- **Live site:** <https://eggsell.netlify.app/>
- **Admin panel:** `admin.html` (e.g. `/admin.html` on your host)

---

## What it is

- **Frontend only.** HTML + CSS + vanilla JS + [Three.js](https://threejs.org) (r128, CDN). No server, no database.
- **No build / no install.** Open `index.html` or serve the folder statically.
- **Stock + sales** are kept in the browser's `localStorage`. Nothing is shared across devices; **nothing is real payment/auth security**.
- **Ordering** builds a formatted message and opens `https://wa.me/<number>`; the **customer presses send**. The seller confirms.
- Works on phones & desktops, **dark mode**, keyboard-accessible, `prefers-reduced-motion`.

### Pages

| Page | Purpose |
| ------ | --------- |
| `index.html` | Customer shop: hero, live 3D stock, order form, payment, FAQ, contact |
| `admin.html` | Owner dashboard: stats, add/remove stock, recent sales + CSV, reset |
| `success.html` | Standalone order-success page (the main flow uses an inline modal) |
| `style.css` | All styles, themes, responsive layout (no framework) |
| `script.js` | Classic script: stock, ordering, WhatsApp, Three.js, theme, nav |
| `config.js` | **Set your real values here** (no `process.env` in a no-build browser page) |
| `AGENTS.md` | Notes for AI/code agents working on this repo |

---

## Run it

```bash
# Option A: just open index.html in a browser
# Option B: any static server, e.g.
python3 -m http.server 8000      # → http://localhost:8000
# Option C: VS Code "Live Server"
```

There is **nothing to compile** and no `npm install`. Three.js loads from a CDN, so the 3D display needs internet; the rest works offline. Serve over **HTTP** (not `file://`) so `localStorage` and modules/`defer` behave.

---

## Configure — edit `config.js`

```js
window.EGGCELLENT_CONFIG = {
    SHOP_NAME: 'EggCellent',
    CURRENCY: '৳',
    WHATSAPP_NUMBER: '8801XXXXXXXXX',   // <-- your number, digits only, international (880…)
    PAYMENT_NUMBER: '8801XXXXXXXXX',    // <-- shown for bKash/Nagad
    HOTLINE: '01XXX-XXXXXX',
    EMAIL: 'hello@eggcellent.com',
    ADDRESS: 'Your farm address, City',
    PRICE_PER_EGG: 12,                  // ৳ per egg
    DELIVERY_CHARGE: 5,                 // ৳ flat
    MIN_ORDER: 4,                       // minimum eggs
    INITIAL_STOCK: 60,                  // starting stock
    ADMIN_PASSWORD: 'CHANGE_ME_ADMIN_PASSWORD', // admin.html gate — NOT real security
    STORAGE_KEY: 'eggcellent_stock'
};
```

Then serve + open `index.html`. **This replaces the old broken `process.env.CONTUCT_NUMBER` / `process.env.ADMIN_PASSWORD`**, which can never work in a no-bundler browser page. There is no `.env` / build-time env injection. (A separate nested `egg-seller/` Vite scaffold exists but is untracked and unrelated; a Vite app would use `VITE_*` + `import.meta.env`.)

---

## Customer ordering

- Stock dashboard (total / sold / available / revenue) + **interactive 3D** egg trays (drag to rotate, zoom; count = available).
- Quantity: +/−, type, or quick **5 / 8 / 10 / 12**; clamped to available.
- **Minimum 4 eggs.** Price **৳12/egg + ৳5 delivery**; total updates live.
- Required: name, phone, delivery address; optional note. Inline validation.
- **Payment:** Cash on Delivery, **bKash**, **Nagad**. bKash/Nagad show payout number + QR (`api.qrserver.com`, placeholder) and require payment details/reference.
- **Place order** → local stock updated + saved → success modal + **3s countdown → opens WhatsApp** (`wa.me`) with a Bengali-formatted message (customer/name, phone, address, note, qty, total ৳, payment, payment details). **Customer presses send.** "Open WhatsApp now" + manual fallback.
- **Dark mode** toggle; mobile hamburger nav; responsive; scroll reveal; toasts; `no-JS` notice.

### Pricing (defaults, edit `config.js`)

| Item | Value |
| ------ | ------- |
| Price per egg | ৳12 |
| Delivery | ৳5 flat |
| Minimum order | 4 eggs |
| Initial / reset stock | 60 eggs |

Example, 10 eggs: `10 × ৳12 + ৳5 = ৳125`.

---

## Admin panel (`admin.html`)

- Client-side password (`ADMIN_PASSWORD` in `config.js`, default `CHANGE_ME_ADMIN_PASSWORD`). **Convenience only — anyone can read page source. Not real access control.**
- Stats: total stock, sold, available, revenue.
- **Add** / **remove** (correction; can't go below sold count); **reset** → 60 eggs + clear history.
- **Recent sales** table + **CSV export**; refresh; cross-tab sync; dark mode.
- `noindex`. Reads/writes the same `eggcellent_stock` key. **Not shared across devices.**

---

## Data storage

Browser **`localStorage`**, key `eggcellent_stock`:

```json
{ "totalStock": 60, "soldCount": 0, "revenue": 0, "sales": [] }
```

Sale: `{ "qty": 10, "amount": 125, "time": "…", "customer": "…", "payment": "cod" }`. `available = totalStock - soldCount`. Order recording + admin changes are **local-only**; the seller still receives the order on WhatsApp. **For real customers add a backend, server-side stock validation, payment verification, real admin auth, and a database.** (See "Security" below.)

---

## Order flow

```
Customer page → choose qty (≥4) → enter details → pick payment
   → [local stock + sale saved in browser] → success modal
   → 3s countdown → open WhatsApp (wa.me) → CUSTOMER presses send → shop confirms
Admin (admin.html) → view stats/sales → add/remove/reset stock (same localStorage, same device)
```

---

## Tech stack

HTML5 · CSS3 (custom properties, dark mode, responsive) · vanilla JS (ES2023, classic `defer` scripts) · **Three.js r128 + OrbitControls (CDN)** · `localStorage` · **WhatsApp `wa.me`** · **QR Server (`api.qrserver.com`)**. No npm packages, no bundler, no backend. `config.js`. See `AGENTS.md`.

**External requests (internet needed for 3D + QR):** `cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`, `cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js`, `api.qrserver.com`, `wa.me`.

**Open Graph / social:** `og:*` + `twitter:*` meta point at `https://eggsell.netlify.app/og-banner.jpg`. **`og-banner.jpg` is not in this repo** — add a 1200×630 image at that path on your host (or change the URLs).

---

## Security considerations (frontend-only)

This is a demo/lightweight site, **not** hardened. For production add: real admin authentication, backend API, server-side stock + order validation, **real payment verification**, admin authorization, order IDs, customer order history, database + backups, HTTPS. **Never rely on JavaScript or `localStorage` for critical stock, payment, or authentication.** The admin password in `config.js` is shipped to the browser and is **not** secret. **No `process.env`** is read; nothing here is a server-side secret.

---

## Contributing / license

Fork → `git checkout -b feature/AmazingFeature` → commit → push → PR. (Edit `config.js`, not secrets; `.env` is git-ignored.)

License: **MIT** intended, but **no `LICENSE.txt` file is present in this repo**.

Contact: <seman2.1206@proton.me> · <https://eggsell.netlify.app/>
