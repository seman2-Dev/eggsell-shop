import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useStock } from '../../context/StockContext.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import {
    buildWhatsAppMessage, buildWhatsAppUrl, clampQty, money,
    DELIVERY_CHARGE, MIN_ORDER, PAYMENT_NUMBER, PRICE_PER_EGG, SHOP_NAME,
} from '../../lib/stock.ts';
import type { PaymentMethod } from '../../lib/types.ts';
import SuccessModal from '../layouts/Success.tsx';

const COUNTDOWN_SECONDS = 3;
const QUICK_QUANTITIES = [5, 8, 10, 12];

interface PendingOrder {
    qty: number;
    total: number;
    name: string;
    phone: string;
    address: string;
    note: string;
    paymentMethod: PaymentMethod;
    paymentDetails: string;
    whatsappUrl: string;
}

const Order = () => {
    const { available, placeOrder } = useStock();
    const toast = useToast();

    const [qty, setQty] = useState<number>(MIN_ORDER);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [note, setNote] = useState('');
    const [payment, setPayment] = useState<PaymentMethod>('cod');
    const [paymentDetails, setPaymentDetails] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState<PendingOrder | null>(null);
    const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);

    const total = qty * PRICE_PER_EGG + (qty > 0 ? DELIVERY_CHARGE : 0);
    const invalid = available === 0 || qty < MIN_ORDER || qty > available;
    const showMobilePay = payment === 'bkash' || payment === 'nagad';

    const paymentQrUrl = showMobilePay
        ? `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(`${payment === 'bkash' ? 'bKash' : 'Nagad'}-Payment-${SHOP_NAME}`)}`
        : '';

    function setFieldError(id: string, message: string) {
        setErrors(prev => ({ ...prev, [id]: message }));
    }

    function updateQty(next: number) {
        setQty(clampQty(next, available));
    }

    function setOrderQuantity(count: number) {
        updateQty(Math.min(count, available));
    }

    function validate(): boolean {
        let ok = true;

        if (!name.trim()) { setFieldError('customerName', 'Please enter your full name.'); ok = false; }
        else setFieldError('customerName', '');

        const digits = phone.replace(/[^\d]/g, '');
        if (!phone.trim()) { setFieldError('customerPhone', 'Please enter your phone number.'); ok = false; }
        else if (digits.length < 7) { setFieldError('customerPhone', 'That phone number looks too short.'); ok = false; }
        else setFieldError('customerPhone', '');

        if (!address.trim()) { setFieldError('customerAddress', 'Please enter your delivery address.'); ok = false; }
        else setFieldError('customerAddress', '');

        if (showMobilePay) {
            if (!paymentDetails.trim()) { setFieldError('transactionId', 'Please enter your payment details / reference.'); ok = false; }
            else setFieldError('transactionId', '');
        }

        return ok;
    }

    function openWhatsApp(url?: string | null) {
        const target = url ?? pending?.whatsappUrl;
        if (target) window.open(target, '_blank', 'noopener');
    }

    function closeModal() { setPending(null); }

    function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!validate()) { toast('Please fix the highlighted fields.', 'error'); return; }
        if (qty < MIN_ORDER || qty > available) { toast(`Sorry! Order must be ${MIN_ORDER}–${available} eggs.`, 'error'); return; }

        const result = placeOrder({ qty, customer: name.trim(), payment });
        if (!result.ok) { toast(result.error ?? 'Order could not be placed.', 'error'); return; }

        const orderName = name.trim();
        const orderPhone = phone.trim();
        const orderAddress = address.trim();
        const orderNote = note.trim();
        const orderPaymentDetails = paymentDetails.trim();

        const message = buildWhatsAppMessage({
            name: orderName, phone: orderPhone, address: orderAddress, note: orderNote || undefined,
            qty: result.qty, total: result.total, paymentMethod: payment, paymentDetails: orderPaymentDetails || undefined,
            countdownSeconds: COUNTDOWN_SECONDS,
        });

        setSecondsLeft(COUNTDOWN_SECONDS);
        setPending({
            qty: result.qty, total: result.total, name: orderName, phone: orderPhone, address: orderAddress,
            note: orderNote, paymentMethod: payment, paymentDetails: orderPaymentDetails,
            whatsappUrl: buildWhatsAppUrl(message),
        });

        // reset form
        setName(''); setPhone(''); setAddress(''); setNote(''); setPaymentDetails(''); setPayment('cod');
        setQty(MIN_ORDER);
    }

    // Countdown + auto-open WhatsApp (customer still presses "send"; no backend order).
    useEffect(() => {
        if (!pending) return;
        const iv = window.setInterval(() => setSecondsLeft(s => Math.max(0, s - 1)), 1000);
        const to = window.setTimeout(() => { window.clearInterval(iv); openWhatsApp(pending.whatsappUrl); }, COUNTDOWN_SECONDS * 1000);
        return () => { window.clearInterval(iv); window.clearTimeout(to); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pending]);

    const countdownText = secondsLeft > 0 ? `🔄 Opening WhatsApp in ${secondsLeft}…` : '🔄 Opening WhatsApp…';

    return (
        <section className="section container order-section" id="order">
            <div className="card">
                <h2>📋 Place your order</h2>
                <p className="order-subnote">Fresh eggs · <strong>min {MIN_ORDER}</strong> · {money(PRICE_PER_EGG)}/egg + {money(DELIVERY_CHARGE)} delivery · <span id="orderAvailability">{available}</span> available</p>

                <div className="order-layout">
                    {/* Controls */}
                    <div className="order-controls">
                        <div className="quantity-selector">
                            <label htmlFor="orderQuantity">How many eggs do you want?</label>
                            <div className="counter">
                                <button type="button" id="qtyMinus" className="ctrl-btn" aria-label="Decrease quantity" onClick={() => updateQty(qty - 1)}>−</button>
                                <input
                                    type="number" id="orderQuantity" value={qty} min={MIN_ORDER} max={Math.max(available, MIN_ORDER)} step={1}
                                    inputMode="numeric" aria-label="Order quantity"
                                    onChange={(e) => updateQty(Number(e.target.value) || 0)}
                                />
                                <button type="button" id="qtyPlus" className="ctrl-btn" aria-label="Increase quantity" onClick={() => updateQty(qty + 1)}>+</button>
                            </div>
                            <p className="max-hint">Min {MIN_ORDER} · Max <span id="maxOrderHint">{available}</span> available</p>
                        </div>

                        <div className="quick-select" role="group" aria-label="Quick quantity">
                            <span>Quick:</span>
                            {QUICK_QUANTITIES.map(q => (
                                <button key={q} type="button" className={`quick-btn${qty === Math.min(q, available) ? ' active' : ''}`} onClick={() => setOrderQuantity(q)}>{q} pcs</button>
                            ))}
                        </div>

                        <div className="price-breakdown" aria-live="polite">
                            <div className="price-row"><span>Price per egg</span><span id="pricePerEgg">{money(PRICE_PER_EGG)}</span></div>
                            <div className="price-row"><span>Quantity</span><span id="orderQtyDisplay">{qty} pcs</span></div>
                            <div className="price-row"><span>Delivery charge</span><span id="deliveryCharge">{money(DELIVERY_CHARGE)}</span></div>
                            <div className="price-row total"><span>Total</span><span id="orderTotalDisplay">{money(total)}</span></div>
                        </div>

                        <div className="info-grid">
                            <div className="info-card"><span className="info-icon" aria-hidden="true">🥚</span>Fresh Egg</div>
                            <div className="info-card"><span className="info-icon" aria-hidden="true">📦</span>Safe Packaging</div>
                            <div className="info-card"><span className="info-icon" aria-hidden="true">🚚</span>Home Delivery</div>
                        </div>
                    </div>

                    {/* Form */}
                    <form className="order-form" id="orderForm" noValidate onSubmit={onSubmit}>
                        <h3>👤 Delivery information</h3>

                        <div className={`form-group${errors.customerName ? ' has-error' : ''}`} id="group-customerName">
                            <label htmlFor="customerName">Full name <span className="req" aria-hidden="true">*</span></label>
                            <input type="text" id="customerName" name="customerName" placeholder="Enter your full name" autoComplete="name" required
                                value={name} aria-invalid={!!errors.customerName} onChange={e => { setName(e.target.value); setFieldError('customerName', ''); }} />
                            <span className="field-error" id="err-customerName">{errors.customerName ?? ''}</span>
                        </div>

                        <div className={`form-group${errors.customerPhone ? ' has-error' : ''}`} id="group-customerPhone">
                            <label htmlFor="customerPhone">Phone number <span className="req" aria-hidden="true">*</span></label>
                            <input type="tel" id="customerPhone" name="customerPhone" placeholder="01XXXXXXXXX" autoComplete="tel" inputMode="tel" required
                                value={phone} aria-invalid={!!errors.customerPhone} onChange={e => { setPhone(e.target.value); setFieldError('customerPhone', ''); }} />
                            <span className="field-error" id="err-customerPhone">{errors.customerPhone ?? ''}</span>
                        </div>

                        <div className={`form-group${errors.customerAddress ? ' has-error' : ''}`} id="group-customerAddress">
                            <label htmlFor="customerAddress">Delivery address <span className="req" aria-hidden="true">*</span></label>
                            <textarea id="customerAddress" name="customerAddress" rows={2} placeholder="House, Road, Area, City" autoComplete="street-address" required
                                value={address} aria-invalid={!!errors.customerAddress} onChange={e => { setAddress(e.target.value); setFieldError('customerAddress', ''); }} />
                            <span className="field-error" id="err-customerAddress">{errors.customerAddress ?? ''}</span>
                        </div>

                        <div className="form-group">
                            <label htmlFor="deliveryNote">Special note <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(optional)</span></label>
                            <input type="text" id="deliveryNote" name="deliveryNote" placeholder="Any special instructions…" value={note} onChange={e => setNote(e.target.value)} />
                        </div>

                        <fieldset className="payment-section" style={{ border: 'none', padding: 0, margin: '18px 0 0' }}>
                            <legend className="sr-only">Payment method</legend>
                            <h3>💳 Payment method</h3>
                            <div className="payment-options">
                                {(['cod', 'bkash', 'nagad'] as const).map(value => (
                                    <label key={value} className="payment-option">
                                        <input type="radio" name="payment" value={value} checked={payment === value} onChange={() => { setPayment(value); setFieldError('transactionId', ''); }} />
                                        <span className="radio-custom" />
                                        {value === 'cod'
                                            ? <span className="payment-label"><strong>Cash on Delivery</strong><small>Pay when you receive</small></span>
                                            : <span className="payment-label"><strong>{value === 'bkash' ? 'bKash' : 'Nagad'}</strong><small>Send money, then share details</small></span>}
                                    </label>
                                ))}
                            </div>

                            {showMobilePay && (
                                <div id="bkashInfo" className="mobile-payment-info">
                                    <p style={{ fontWeight: 700, color: 'var(--heading)' }}>📱 <span id="paymentMethodName">{payment === 'bkash' ? 'bKash' : 'Nagad'}</span> payment</p>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Send <strong id="paymentAmount" className="payment-amount">{money(total)}</strong> to:</p>
                                    <p className="payment-number"><span id="paymentNumberDisplay">{PAYMENT_NUMBER}</span></p>
                                    <img id="paymentQRCode" alt="Payment QR code" width={160} height={160} src={paymentQrUrl} />
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Use “Send Money”, then enter your payment details below.</p>
                                    <div className={`form-group${errors.transactionId ? ' has-error' : ''}`} id="group-transactionId" style={{ marginTop: 12, marginBottom: 0 }}>
                                        <label htmlFor="transactionId">Payment details / reference <span className="req" aria-hidden="true">*</span></label>
                                        <textarea id="transactionId" name="transactionId" rows={2} placeholder="Your name, sender number, and transaction/reference ID…"
                                            value={paymentDetails} aria-invalid={!!errors.transactionId} onChange={e => { setPaymentDetails(e.target.value); setFieldError('transactionId', ''); }} />
                                        <span className="field-error" id="err-transactionId">{errors.transactionId ?? ''}</span>
                                    </div>
                                </div>
                            )}
                        </fieldset>

                        <button type="submit" className="order-btn" id="orderBtn" disabled={invalid}>
                            🛒 Place order — <span id="orderBtnPrice">{money(total)}</span>
                        </button>

                        <p className="order-notice" id="orderNotice" hidden={!(available > 0 && invalid)}>You must order at least {MIN_ORDER} eggs and cannot exceed available stock.</p>

                        <div className="order-note">
                            <span aria-hidden="true">📲</span>
                            <span>Your order opens in WhatsApp after a 3-second countdown — just press <strong>send</strong>. No backend; nothing is stored on our servers.</span>
                        </div>
                    </form>
                </div>

                {available === 0 && (
                    <div className="out-of-stock" id="outOfStockMsg"><p>😔 Sorry, eggs are out of stock! Please check back later.</p></div>
                )}
            </div>

            <SuccessModal
                open={!!pending}
                pending={pending}
                countdownText={countdownText}
                onClose={closeModal}
                onOpenWhatsApp={() => openWhatsApp()}
            />
        </section>
    );
};

export default Order;
