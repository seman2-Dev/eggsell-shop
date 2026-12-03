# 🥚 EggCellent — Vite + React + TypeScript

Beautiful, responsive, **frontend-only** egg-selling site. No backend. Multi-page Vite app. See `AGENTS.md`.

## Run
```bash
npm install
npm run dev        # http://localhost:5173  → / , /admin.html , /success.html
npm run build      # tsc -b && vite build → dist/  (+ multi-page + /config.js)
npm run lint       # eslint .
npm run preview    # serve dist/
```
No `test`. Node 24.

## Pages & structure
- `index.html` → `src/main.tsx` → `App.tsx` (shop)
- `admin.html` → `src/admin.tsx` → `components/AdminPanel.tsx`
- `success.html` → `src/success.tsx` → `components/SuccessPage.tsx`
- `src/components/**` (`Hero`, `layouts/*`, `sections/*`, `three/EggScene`, `AdminPanel`, `SuccessPage`)
- `src/lib/stock.ts` (ordering/stock/WhatsApp), `src/lib/config.ts`, `src/lib/types.ts`
- `src/context/*` (`StockContext`, `ThemeContext`, `ToastContext`)
- `public/config.js` → `/config.js` (`window.EGGCELLENT_CONFIG`, **not secret**); `public/favicon.svg`
- `src/index.css`; `src/vite-env.d.ts`; `tsconfig.{app,node}.json`; `vite.config.ts`; `eslint.config.js`

## Contract
`localStorage` `eggcellent_stock` `{totalStock,soldCount,revenue,sales[]}`; **৳12 + ৳5, min 4, stock 60**; shared shop↔admin. **No backend**; customer presses send on WhatsApp `wa.me`. **No `process.env`** — Vite `import.meta.env.VITE_*` + `window.EGGCELLENT_CONFIG`. `.env` git-ignored; nothing is secret. Three.js via `three` + `OrbitControls`. Admin password is client-side only.

## Set real values
`public/config.js` (`WHATSAPP_NUMBER`, `PAYMENT_NUMBER`, `ADMIN_PASSWORD`, contacts, pricing…) or `.env` `VITE_*`. Placeholders retained. Add `og-banner.jpg`. `LICENSE` not included. `CONTUCT_NUMBER` (nested `.env`, misspelled) is not used; `VITE_CONTUCT_NUMBER`/`VITE_WHATSAPP_NUMBER` preferred.
