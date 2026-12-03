import { CONFIG, CURRENCY, DELIVERY_CHARGE, INITIAL_STOCK, MIN_ORDER, PAYMENT_NUMBER, PRICE_PER_EGG, SHOP_NAME, STORAGE_KEY, WHATSAPP_NUMBER } from './config.ts';
import type { PaymentMethod, Sale, StockData } from './types.ts';

export function emptyStock(): StockData {
    return { totalStock: INITIAL_STOCK, soldCount: 0, revenue: 0, sales: [] };
}

/** Tolerant read of unknown/persisted JSON into a valid StockData. */
export function normalizeStock(raw: unknown): StockData {
    if (typeof raw !== 'object' || raw === null) return emptyStock();
    const p = raw as Record<string, unknown>;
    const sales: Sale[] = Array.isArray(p.sales)
        ? (p.sales as unknown[]).filter((s): s is Record<string, unknown> => typeof s === 'object' && s !== null).map((s) => ({
            qty: num(s.qty, 0),
            amount: num(s.amount, 0),
            time: typeof s.time === 'string' ? s.time : '',
            customer: typeof s.customer === 'string' ? s.customer : '',
            payment: isPayment(s.payment) ? s.payment : 'cod',
        }))
        : [];
    return {
        totalStock: num(p.totalStock, INITIAL_STOCK),
        soldCount: num(p.soldCount, 0),
        revenue: num(p.revenue, 0),
        sales,
    };
}

function num(v: unknown, fallback: number): number {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
}

function isPayment(v: unknown): v is PaymentMethod {
    return v === 'cod' || v === 'bkash' || v === 'nagad';
}

/** Load from localStorage (same key/shape as the original app). */
export function loadStock(): StockData {
    try {
        const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
        return saved ? normalizeStock(JSON.parse(saved)) : emptyStock();
    } catch {
        return emptyStock();
    }
}

/** Persist to localStorage. */
export function saveStock(stock: StockData): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stock));
    } catch (err) {
        console.warn('Could not persist stock.', err);
    }
}

export function getAvailableStock(stock: StockData): number {
    return Math.max(0, stock.totalStock - stock.soldCount);
}

export function money(n: number): string {
    return CURRENCY + (Math.round(((Number.isFinite(n) ? n : 0) + Number.EPSILON) * 100) / 100);
}

/** Final order total (qty >= MIN_ORDER always adds delivery). */
export function finalOrderTotal(qty: number): number {
    return qty * PRICE_PER_EGG + DELIVERY_CHARGE;
}

export function clampQty(qty: number, available: number): number {
    if (!Number.isFinite(qty)) return 0;
    return Math.max(0, Math.min(Math.floor(qty), available));
}

export { MIN_ORDER, PRICE_PER_EGG, DELIVERY_CHARGE, INITIAL_STOCK, WHATSAPP_NUMBER, PAYMENT_NUMBER, SHOP_NAME, STORAGE_KEY, CONFIG };

/* ---------------- WhatsApp (original format preserved; Bengali kept for the shop owner) ---------------- */
export interface WhatsAppOrder {
    name: string;
    phone: string;
    address: string;
    note?: string;
    qty: number;
    total: number;
    paymentMethod: PaymentMethod;
    paymentDetails?: string;
    countdownSeconds: number;
}

export function buildWhatsAppMessage(o: WhatsAppOrder): string {
    let messageText = `*📦 নতুন ডিমের অর্ডার এসেছে!*\n\n` +
        `👤 *কাস্টমারের নাম:* ${o.name}\n` +
        `📞 *মোবাইল নম্বর:* ${o.phone}\n` +
        `📍 *ঠিকানা:* ${o.address}\n`;

    if (o.note) messageText += `📝 *নোট:* ${o.note}\n`;

    messageText += `-----------------------------\n` +
        `🥚 *মোট ডিমের সংখ্যা:* ${o.qty} টি\n` +
        `💰 *সর্বমোট বিল:* ${CURRENCY}${o.total}\n` +
        `💳 *পেমেন্ট মেথড:* ${o.paymentMethod === 'cod' ? 'Cash on Delivery' : o.paymentMethod.toUpperCase()}\n`;

    if (o.paymentDetails) messageText += `📝 *পেমেন্ট বিবরণী:* ${o.paymentDetails}\n`;

    messageText += `-----------------------------\n` +
        `_অর্ডারটি ${o.countdownSeconds} সেকেন্ড অপেক্ষার পর অটো-সাবমিট হয়েছে।_`;

    return messageText;
}

export function buildWhatsAppUrl(messageText: string): string {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageText)}`;
}
