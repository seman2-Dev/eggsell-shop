/* =====================================================================
   EggCellent — public runtime config (loaded as /config.js, before the bundle).
   Copied verbatim by Vite from public/. NOT secret — it ships to the browser.
   Replaces the old no-bundler `process.env.CONTUCT_NUMBER` (misspelled) and
   `process.env.ADMIN_PASSWORD`, which cannot work without a build step.
   Values here can be overridden by VITE_* in .env (Vite, browser-exposed).
   ===================================================================== */
window.EGGCELLENT_CONFIG = {
    SHOP_NAME: 'EggCellent',
    TAGLINE: 'Farm Fresh • Organic • Direct to Your Door',
    CURRENCY: '৳',

    // Your real WhatsApp number, digits only, international (880…, no '+', no spaces).
    WHATSAPP_NUMBER: '8801XXXXXXXXX',
    // Shown to customers for bKash/Nagad (display only).
    PAYMENT_NUMBER: '8801XXXXXXXXX',

    HOTLINE: '01XXX-XXXXXX',
    EMAIL: 'hello@eggcellent.com',
    ADDRESS: 'Your farm address, City, Bangladesh',

    PRICE_PER_EGG: 12,
    DELIVERY_CHARGE: 5,
    MIN_ORDER: 4,
    INITIAL_STOCK: 60,

    // Admin gate (admin.html). CLIENT-SIDE convenience ONLY — NOT real security.
    ADMIN_PASSWORD: 'CHANGE_ME_ADMIN_PASSWORD',

    STORAGE_KEY: 'eggcellent_stock',
    THEME_KEY: 'eggcellent_theme'
};
