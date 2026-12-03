# AGENTS.md

**Vite 8 + React 19 + TypeScript** multi-page app (no backend). Converted from the static EggCellent site.

## Commands
- `npm run dev` · `npm run build` = **`tsc -b && vite build`** → `dist/` · `npm run lint` = `eslint .` · `npm run preview`. No `test`. Both `lint` + `build` verified.
- React Compiler enabled (`@vitejs/plugin-react` + `@rolldown/plugin-babel` + `babel-plugin-react-compiler`); no need to hand-memo. `@vitejs/devtools` serve-only.

## Pages (multi-page; `vite.config.ts` `rollupOptions.input`)
- `index.html` → `src/main.tsx` → `App.tsx` (shop). `admin.html` → `src/admin.tsx` → `components/AdminPanel.tsx`. `success.html` → `src/success.tsx` → `components/SuccessPage.tsx`.
- `/config.js` (`public/config.js`) loaded before bundle on every page.
- Output `/index.html`, `/admin.html`, `/success.html`, `/config.js`. `noindex` admin.

## Components (`src/components/...`)
- `Hero`, `layouts/Header`, `layouts/Footer`, `layouts/ThemeToggle`, `layouts/Toasts`, `layouts/Success` (order modal), `sections/StockDisplay`, `sections/Features`, `sections/HowItWork`, `sections/Order`, `sections/FAQ`, `three/EggScene`, `AdminPanel`, `SuccessPage`.
- JSX rules: `className`, `htmlFor`, `style={{…}}`, self-closing tags, `{/* comments */}` (not `<!-- -->`). `verbatimModuleSyntax` (`import type`), `erasableSyntaxOnly`, `noUnusedLocals/Parameters`, `allowImportingTsExtensions` (`.tsx`/`.ts` imports). `react-refresh/only-export-components` + `react-hooks/set-state-in-effect` enforced (split context/hooks; no sync `setState` in effect bodies; setState in subscription callbacks ok).

## Logic (`src/lib`)
- `stock.ts`: `loadStock`/`saveStock`/`normalizeStock`, `getAvailableStock`, `money`, `orderTotal`, `finalOrderTotal`, `clampQty`, `buildWhatsAppMessage`, `buildWhatsAppUrl`, `MIN_ORDER`, `PRICE_PER_EGG`, `DELIVERY_CHARGE`, `INITIAL_STOCK`, `STORAGE_KEY`, `WHATSAPP_NUMBER`, `PAYMENT_NUMBER`.
- `config.ts` `CONFIG` + `window.EGGCELLENT_CONFIG` + `VITE_*`. `types.ts` `StockData`/`Sale`/`PaymentMethod`.
- **`src/context/StockContext.tsx`** `StockProvider`+`useStock`; `placeOrder` re-reads `loadStock()`, validates `MIN_ORDER..available`, `total=qty*PRICE+DELIVERY`, `+sale{qty,amount,time,customer,payment}`, persists. `addStock`/`removeStock`(guard `totalStock-n>=soldCount`)/`resetStock`. `storage` sync.
- `ThemeContext` `data-theme` + `eggcellent_theme` + `prefers-color-scheme`. `ToastContext`+`Toasts`.
- `EggScene`: `three` + `OrbitControls`, two 6×5 trays, `available`, dark bg, resize, cleanup; `@types/three`.

## Contract (unchanged)
- `localStorage` `eggcellent_stock` `{totalStock,soldCount,revenue,sales:[{qty,amount,time,customer,payment}]}`; **৳12 + ৳5, min 4, stock 60**; `available=totalStock-soldCount`. **No backend**; customer presses send on WhatsApp `wa.me` (original Bengali message). `success.html` + inline `Success` modal. Admin shares key; **client-side password not real security.**
- **No `process.env`** (Vite uses `import.meta.env.VITE_*`; `window.EGGCELLENT_CONFIG`). Original `process.env.CONTUCT_NUMBER`(misspelled)/`process.env.ADMIN_PASSWORD` replaced. Nothing here is secret. Nested `.env` `CONTUCT_NUMBER`/`ADMIN_PASSWORD` keys are **not** exposed to the browser unless renamed `VITE_*`; gitignored.
- **`public/config.js` ships to browser** — no secrets. `.env` VITE_* also ships. Frontend-only.
