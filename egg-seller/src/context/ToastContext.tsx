/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useRef, useState } from 'react';
import type { ReactNode } from 'react';

export type ToastType = 'info' | 'success' | 'error';

export interface Toast { id: number; message: string; type: ToastType; leaving?: boolean; }

interface ToastContextValue {
    toast: (message: string, type?: ToastType) => void;
    toasts: Toast[];
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const idRef = useRef(0);

    const toast = useCallback((message: string, type: ToastType = 'info') => {
        const id = ++idRef.current;
        setToasts(prev => [...prev, { id, message, type }]);
        window.setTimeout(() => {
            setToasts(prev => prev.map(t => (t.id === id ? { ...t, leaving: true } : t)));
        }, 3200);
        window.setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 3600);
    }, []);

    return <ToastContext.Provider value={{ toast, toasts }}>{children}</ToastContext.Provider>;
}

export function useToastContext(): ToastContextValue {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within <ToastProvider>');
    return ctx;
}

/** Convenience hook returning just the `toast` dispatcher. */
export function useToast(): (message: string, type?: ToastType) => void {
    return useToastContext().toast;
}
