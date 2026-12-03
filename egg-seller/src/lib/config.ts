import type { EggCellentConfig } from './types.ts';

declare global {
    interface Window {
        /** Public runtime config, loaded from /config.js (see public/config.js). Not secret. */
        EGGCELLENT_CONFIG?: Partial<EggCellentConfig>;
    }
}

const win = typeof window !== 'undefined' ? window : undefined;
const runtime: Partial<EggCellentConfig> = win?.EGGCELLENT_CONFIG ?? {};
// Vite exposes only VITE_-prefixed .env vars to the browser (import.meta.env).
const env = import.meta.env as Record<string, string | undefined>;

function pick(...vals: Array<string | number | undefined | null>): string {
    for (const v of vals) {
        if (v !== undefined && v !== null && String(v).trim() !== '') return String(v);
    }
    return '';
}

function num(v: string | number | undefined, fallback: number): number {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
}

const digitsOnly = (s: string): string => s.replace(/[^\d]/g, '');

// Replaces the original no-bundler `process.env.CONTUCT_NUMBER` (misspelled)
// and `process.env.ADMIN_PASSWORD`, which can never work in a browser.
// Precedence: window.EGGCELLENT_CONFIG (public/config.js) → VITE_* .env → default.
export const CONFIG: EggCellentConfig = {
    SHOP_NAME: pick(runtime.SHOP_NAME, env.VITE_SHOP_NAME, 'EggCellent'),
    TAGLINE: pick(runtime.TAGLINE, env.VITE_TAGLINE, 'Farm Fresh • Organic • Direct to Your Door'),
    CURRENCY: pick(runtime.CURRENCY, env.VITE_CURRENCY, '৳'),
    WHATSAPP_NUMBER: digitsOnly(pick(runtime.WHATSAPP_NUMBER, env.VITE_WHATSAPP_NUMBER, env.VITE_CONTUCT_NUMBER, '8801XXXXXXXXX')),
    PAYMENT_NUMBER: pick(runtime.PAYMENT_NUMBER, env.VITE_PAYMENT_NUMBER, '8801XXXXXXXXX'),
    HOTLINE: pick(runtime.HOTLINE, env.VITE_HOTLINE, '01XXX-XXXXXX'),
    EMAIL: pick(runtime.EMAIL, env.VITE_EMAIL, 'hello@eggcellent.com'),
    ADDRESS: pick(runtime.ADDRESS, env.VITE_ADDRESS, 'Your farm address, City'),
    PRICE_PER_EGG: num(runtime.PRICE_PER_EGG ?? env.VITE_PRICE_PER_EGG, 12),
    DELIVERY_CHARGE: num(runtime.DELIVERY_CHARGE ?? env.VITE_DELIVERY_CHARGE, 5),
    MIN_ORDER: num(runtime.MIN_ORDER ?? env.VITE_MIN_ORDER, 4),
    INITIAL_STOCK: num(runtime.INITIAL_STOCK ?? env.VITE_INITIAL_STOCK, 60),
    ADMIN_PASSWORD: pick(runtime.ADMIN_PASSWORD, env.VITE_ADMIN_PASSWORD, 'CHANGE_ME_ADMIN_PASSWORD'),
    STORAGE_KEY: pick(runtime.STORAGE_KEY, env.VITE_STORAGE_KEY, 'eggcellent_stock'),
    THEME_KEY: pick(runtime.THEME_KEY, env.VITE_THEME_KEY, 'eggcellent_theme'),
};

export const PRICE_PER_EGG = CONFIG.PRICE_PER_EGG;
export const DELIVERY_CHARGE = CONFIG.DELIVERY_CHARGE;
export const MIN_ORDER = CONFIG.MIN_ORDER;
export const INITIAL_STOCK = CONFIG.INITIAL_STOCK;
export const CURRENCY = CONFIG.CURRENCY;
export const WHATSAPP_NUMBER = CONFIG.WHATSAPP_NUMBER;
export const PAYMENT_NUMBER = CONFIG.PAYMENT_NUMBER;
export const SHOP_NAME = CONFIG.SHOP_NAME;
export const STORAGE_KEY = CONFIG.STORAGE_KEY;
export const THEME_KEY = CONFIG.THEME_KEY;
