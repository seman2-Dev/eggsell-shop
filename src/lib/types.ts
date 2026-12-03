// Shared types for the EggCellent app.

export type PaymentMethod = 'cod' | 'bkash' | 'nagad';

/** A recorded sale. Matches the original `eggcellent_stock` contract. */
export interface Sale {
    qty: number;
    amount: number;
    time: string;
    customer: string;
    payment: PaymentMethod;
}

/** Stock + sales state persisted in localStorage under the storage key. */
export interface StockData {
    totalStock: number;
    soldCount: number;
    revenue: number;
    sales: Sale[];
}

/** Runtime shop configuration (window.EGGCELLENT_CONFIG / VITE_* / defaults). */
export interface EggCellentConfig {
    SHOP_NAME: string;
    TAGLINE: string;
    CURRENCY: string;
    WHATSAPP_NUMBER: string;
    PAYMENT_NUMBER: string;
    HOTLINE: string;
    EMAIL: string;
    ADDRESS: string;
    PRICE_PER_EGG: number;
    DELIVERY_CHARGE: number;
    MIN_ORDER: number;
    INITIAL_STOCK: number;
    /** Client-side convenience ONLY — NOT real security on a frontend-only site. */
    ADMIN_PASSWORD: string;
    STORAGE_KEY: string;
    THEME_KEY: string;
}

/** Order input for placing an order. */
export interface OrderInput {
    qty: number;
    customer: string;
    payment: PaymentMethod;
}
