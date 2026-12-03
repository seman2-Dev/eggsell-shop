/* =====================================================================
   EggCellent — config.js
   Single place for shop settings. No build step needed.
   Loaded before script.js. NOTE: this site is static/frontend-only, so
   these values ship to the browser — none of this is secret.
   ===================================================================== */
window.EGGCELLENT_CONFIG = {
    // Business
    SHOP_NAME: 'EggCellent',
    TAGLINE: 'Farm Fresh • Organic • Direct to Your Door',
    CURRENCY: '৳',

    // --- Set your real WhatsApp number in international format, digits only.
    // Example Bangladesh mobile: '8801XXXXXXXXXX' (880 + 1X + 8 digits, no '+', no spaces).
    // Replace the placeholder below. This replaces the old broken
    // `process.env.CONTUCT_NUMBER` reference, which cannot work in a no-build browser page.
    WHATSAPP_NUMBER: '8801XXXXXXXXX',

    // Mobile-money payout number shown to customers for bKash/Nagad (display only).
    PAYMENT_NUMBER: '8801XXXXXXXXX',

    // Contact shown in footer.
    HOTLINE: '01XXX-XXXXXX',
    EMAIL: 'hello@eggcellent.com',
    ADDRESS: 'Your farm address, City, Bangladesh',

    // Ordering rules (mirrors script.js defaults; edit BOTH if you change pricing).
    PRICE_PER_EGG: 12,
    DELIVERY_CHARGE: 5,
    MIN_ORDER: 4,
    INITIAL_STOCK: 60,

    // Admin panel (admin.html) — client-side convenience ONLY, NOT real security.
    // Anyone can read this in page source. Replace the placeholder.
    // (Replaces the old broken `process.env.ADMIN_PASSWORD` reference.)
    ADMIN_PASSWORD: 'CHANGE_ME_ADMIN_PASSWORD',

    // localStorage key for shared stock/sales state (must match script.js + admin.html).
    STORAGE_KEY: 'eggcellent_stock'
};
