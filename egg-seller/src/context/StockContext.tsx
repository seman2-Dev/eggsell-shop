/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
    finalOrderTotal, getAvailableStock, loadStock, saveStock,
    INITIAL_STOCK, MIN_ORDER, STORAGE_KEY,
} from '../lib/stock.ts';
import type { OrderInput, PaymentMethod, StockData } from '../lib/types.ts';

export interface OrderResult {
    ok: boolean;
    total: number;
    qty: number;
    error?: string;
}

interface StockContextValue {
    stock: StockData;
    available: number;
    /** Place an order: validate min/availability, update + persist local stock + sale. */
    placeOrder: (input: OrderInput) => OrderResult;
    addStock: (qty: number) => void;
    removeStock: (qty: number) => boolean;
    resetStock: () => void;
    reload: () => void;
}

const StockContext = createContext<StockContextValue | null>(null);

export function StockProvider({ children }: { children: ReactNode }) {
    const [stock, setStock] = useState<StockData>(() => loadStock());

    const reload = useCallback(() => setStock(loadStock()), []);

    // Keep in sync across tabs/components sharing localStorage.
    useEffect(() => {
        const onStorage = (e: StorageEvent) => { if (e.key === STORAGE_KEY) reload(); };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, [reload]);

    const commit = useCallback((next: StockData) => {
        setStock(next);
        saveStock(next);
    }, []);

    const placeOrder = useCallback<StockContextValue['placeOrder']>((input) => {
        const qty = Math.floor(input.qty);
        const current = loadStock(); // re-read freshest persisted state
        const available = getAvailableStock(current);

        if (qty < MIN_ORDER || qty > available) {
            return { ok: false, total: 0, qty, error: `Order must be ${MIN_ORDER}–${available} eggs.` };
        }

        const total = finalOrderTotal(qty);
        const payment: PaymentMethod = input.payment;
        const now = new Date();

        const next: StockData = {
            totalStock: current.totalStock,
            soldCount: current.soldCount + qty,
            revenue: current.revenue + total,
            sales: [...current.sales, {
                qty,
                amount: total,
                time: now.toLocaleDateString() + ' ' + now.toLocaleTimeString(),
                customer: input.customer,
                payment,
            }],
        };

        commit(next);
        return { ok: true, total, qty };
    }, [commit]);

    const addStock = useCallback((qty: number) => {
        const n = Math.floor(qty);
        if (!Number.isFinite(n) || n < 1) return;
        const current = loadStock();
        commit({ ...current, totalStock: current.totalStock + n });
    }, [commit]);

    const removeStock = useCallback((qty: number): boolean => {
        const n = Math.floor(qty);
        if (!Number.isFinite(n) || n < 1) return false;
        const current = loadStock();
        if (current.totalStock - n < current.soldCount) return false; // can't go below sold count
        commit({ ...current, totalStock: current.totalStock - n });
        return true;
    }, [commit]);

    const resetStock = useCallback(() => {
        commit({ totalStock: INITIAL_STOCK, soldCount: 0, revenue: 0, sales: [] });
    }, [commit]);

    const available = getAvailableStock(stock);

    const value = useMemo<StockContextValue>(() => ({
        stock, available, placeOrder, addStock, removeStock, resetStock, reload,
    }), [stock, available, placeOrder, addStock, removeStock, resetStock, reload]);

    return <StockContext.Provider value={value}>{children}</StockContext.Provider>;
}

export function useStock(): StockContextValue {
    const ctx = useContext(StockContext);
    if (!ctx) throw new Error('useStock must be used within <StockProvider>');
    return ctx;
}
