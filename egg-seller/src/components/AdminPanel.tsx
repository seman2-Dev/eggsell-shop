import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ThemeProvider } from '../context/ThemeContext.tsx';
import { ToastProvider, useToast } from '../context/ToastContext.tsx';
import Toasts from './layouts/Toasts.tsx';
import { CONFIG } from '../lib/config.ts';
import { INITIAL_STOCK, loadStock, money, saveStock, STORAGE_KEY } from '../lib/stock.ts';
import type { StockData } from '../lib/types.ts';

const AdminPanelInner = () => {
    const toast = useToast();
    const [authed, setAuthed] = useState(false);
    const [pass, setPass] = useState('');
    const [loginError, setLoginError] = useState('');
    const [stock, setStock] = useState<StockData>(() => loadStock());
    const [qtyInput, setQtyInput] = useState(30);

    const available = stock.totalStock - stock.soldCount;

    const reload = useCallback(() => setStock(loadStock()), []);

    useEffect(() => {
        const onStorage = (e: StorageEvent) => { if (e.key === STORAGE_KEY) reload(); };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, [reload]);

    function checkAccess(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (pass === CONFIG.ADMIN_PASSWORD) {
            setLoginError('');
            setAuthed(true);
            reload();
        } else {
            setLoginError('❌ Unauthorized. Wrong password.');
        }
    }

    function adjustInput(amount: number) {
        setQtyInput(prev => Math.max(1, (Number.isFinite(prev) ? prev : 0) + amount));
    }

    function applyStockChange(action: 'add' | 'remove') {
        const qty = Math.floor(qtyInput) || 0;
        if (qty <= 0) { toast('Please enter a valid quantity.', 'error'); return; }

        const current = loadStock();
        if (action === 'add') {
            const next: StockData = { ...current, totalStock: current.totalStock + qty };
            saveStock(next); setStock(next); toast(`✅ Added ${qty} eggs.`, 'success');
        } else {
            if (current.totalStock - qty < current.soldCount) {
                toast('❌ Cannot reduce total stock below eggs already sold.', 'error'); return;
            }
            const next: StockData = { ...current, totalStock: current.totalStock - qty };
            saveStock(next); setStock(next); toast(`⚠️ Removed ${qty} eggs.`, 'success');
        }
        setQtyInput(30);
    }

    function resetSystem() {
        if (window.confirm('🚨 Warning! Reset stock to 60 eggs and clear all history?')) {
            const next: StockData = { totalStock: INITIAL_STOCK, soldCount: 0, revenue: 0, sales: [] };
            saveStock(next); setStock(next); toast('🚨 System reset.', 'success');
        }
    }

    function exportCsv() {
        const sales = stock.sales ?? [];
        const rows: (string | number)[][] = [['time', 'customer', 'qty', 'amount', 'payment']];
        sales.forEach(s => rows.push([s.time ?? '', s.customer ?? '', s.qty ?? '', s.amount ?? '', s.payment ?? '']));
        const csv = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'eggcellent-sales.csv';
        document.body.appendChild(a); a.click(); a.remove();
        URL.revokeObjectURL(url);
    }

    if (!authed) {
        return (
            <div className="admin-wrap">
                <form className="admin-login" noValidate onSubmit={checkAccess}>
                    <div className="modal-egg" aria-hidden="true" style={{ fontSize: '3rem' }}>🥚</div>
                    <h1>EggCellent Admin</h1>
                    <p>Enter the admin password to manage stock &amp; sales.</p>
                    <div className="form-group" style={{ textAlign: 'left' }}>
                        <label htmlFor="adminPass">Admin password</label>
                        <input type="password" id="adminPass" autoComplete="current-password" autoFocus required
                            value={pass} onChange={e => setPass(e.target.value)} />
                        <span className="field-error" id="loginError">{loginError}</span>
                    </div>
                    <button className="btn btn-primary btn-block" type="submit">🔑 Unlock</button>
                    <p style={{ marginTop: 16, fontSize: '0.82rem' }}><a href="/index.html">← Back to shop</a></p>
                    <p className="noscript" style={{ marginTop: 14, borderRadius: 10 }}>
                        ⚠️ Client-side convenience only — this is <strong>not</strong> real security.
                    </p>
                </form>
            </div>
        );
    }

    const sales = [...(stock.sales ?? [])].reverse();

    return (
        <div className="admin-shell">
            <header className="admin-header">
                <div>
                    <h1>🥚 EggCellent Admin Panel</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Manage stock · track sales · reset system</p>
                </div>
                <div className="admin-actions">
                    <button className="btn btn-ghost btn-sm" type="button" onClick={reload}>🔄 Refresh</button>
                    <a className="btn btn-ghost btn-sm" href="/index.html">🛒 Shop</a>
                    <button className="btn btn-ghost btn-sm" type="button" onClick={() => { setAuthed(false); setPass(''); }}>🚪 Lock</button>
                </div>
            </header>

            <div className="stats">
                <div className="stat-card"><span>Total Stock</span><strong id="totalStock">{stock.totalStock}</strong></div>
                <div className="stat-card"><span>Sold Count</span><strong id="soldCount">{stock.soldCount}</strong></div>
                <div className="stat-card"><span>Available Eggs</span><strong id="availableStock">{available}</strong></div>
                <div className="stat-card"><span>Total Revenue</span><strong id="totalRevenue">{money(stock.revenue)}</strong></div>
            </div>

            <div className="admin-grid">
                <section className="control-group">
                    <h2>📦 Update stock</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Add eggs to inventory, or correct the count.</p>
                    <div className="input-wrapper">
                        <button className="btn btn-minus btn-sm" type="button" aria-label="Decrease quantity" onClick={() => adjustInput(-1)}>−</button>
                        <input type="number" id="stockInputField" value={qtyInput} min={1} inputMode="numeric" aria-label="Quantity"
                            onChange={e => setQtyInput(Number(e.target.value) || 0)} />
                        <button className="btn btn-plus btn-sm" type="button" aria-label="Increase quantity" onClick={() => adjustInput(1)}>+</button>
                    </div>
                    <button className="btn btn-success btn-block" type="button" onClick={() => applyStockChange('add')}>➕ Add to stock</button>
                    <button className="btn btn-danger btn-block" type="button" style={{ marginTop: 10 }} onClick={() => applyStockChange('remove')}>➖ Remove from stock (correction)</button>
                    <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />
                    <button className="btn btn-danger btn-block" type="button" onClick={resetSystem}>🚨 Reset entire system</button>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 10 }}>Reset restores 60 eggs and clears all sales history.</p>
                </section>

                <section className="card" style={{ padding: 20 }}>
                    <div className="admin-card-title">
                        <h2 style={{ fontSize: '1.1rem' }}>📋 Recent sales</h2>
                        <button className="btn btn-ghost btn-sm" type="button" onClick={exportCsv}>⬇️ Export CSV</button>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead><tr><th>When</th><th>Customer</th><th className="num">Qty</th><th className="num">Amount</th><th>Payment</th></tr></thead>
                            <tbody id="salesBody">
                                {sales.length === 0
                                    ? <tr><td colSpan={5} className="no-sales">No sales yet</td></tr>
                                    : sales.map((s, i) => (
                                        <tr key={`${s.time}-${i}`}>
                                            <td>{s.time || '—'}</td>
                                            <td>{s.customer || '—'}</td>
                                            <td className="num">{s.qty}</td>
                                            <td className="num">{money(s.amount)}</td>
                                            <td>{s.payment || '—'}</td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 12 }}>
                        Stock &amp; sales live in <code>localStorage</code> key <code>{STORAGE_KEY}</code> — not shared across devices, and not real authentication.
                    </p>
                </section>
            </div>
        </div>
    );
};

/** Admin page (multi-page Vite entry /admin.html). Shares `eggcellent_stock`. */
const AdminPanel = () => (
    <ThemeProvider>
        <ToastProvider>
            <AdminPanelInner />
            <Toasts />
        </ToastProvider>
    </ThemeProvider>
);

export default AdminPanel;
