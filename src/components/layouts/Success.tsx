import { money } from '../../lib/stock.ts';
import type { PaymentMethod } from '../../lib/types.ts';

export interface PendingOrderSummary {
    qty: number;
    total: number;
    name: string;
    phone: string;
    address: string;
    note?: string;
    paymentMethod: PaymentMethod;
    paymentDetails?: string;
    whatsappUrl?: string;
}

const paymentLabel = (p: PaymentMethod): string => (p === 'cod' ? 'Cash on Delivery' : p.toUpperCase());

/** Success modal shown after an order (original `#successModal` + injected `#orderSummary`). */
const Success = ({
    open, pending, countdownText, onClose, onOpenWhatsApp,
}: {
    open: boolean;
    pending: PendingOrderSummary | null;
    countdownText: string;
    onClose: () => void;
    onOpenWhatsApp: () => void;
}) => {
    if (!open || !pending) return null;

    return (
        <div className="modal-overlay show" id="successModal" role="dialog" aria-modal="true" aria-labelledby="successTitle" style={{ display: 'flex' }}>
            <div className="modal">
                <button className="modal-close" id="modalClose" type="button" aria-label="Close" onClick={onClose}>✕</button>
                <div className="modal-egg" aria-hidden="true">🥚✨</div>
                <h2 id="successTitle">Order placed successfully!</h2>
                <p className="modal-note">Thank you for choosing EggCellent. We'll contact you shortly to confirm.</p>

                <div className="order-summary" id="orderSummary">
                    <div className="row"><span>👤 Customer</span><span>{pending.name}</span></div>
                    <div className="row"><span>📞 Phone</span><span>{pending.phone}</span></div>
                    <div className="row"><span>📍 Address</span><span>{pending.address}</span></div>
                    <div className="row"><span>🥚 Eggs</span><span>{pending.qty}</span></div>
                    <div className="row"><span>💳 Payment</span><span>{paymentLabel(pending.paymentMethod)}</span></div>
                    <div className="row"><span><strong>💰 Total</strong></span><span><strong>{money(pending.total)}</strong></span></div>
                </div>

                <p className="countdown-msg" id="countdownMsg">{countdownText}</p>

                <button className="btn btn-primary btn-block" id="openWhatsAppBtn" type="button" onClick={onOpenWhatsApp}>📲 Open WhatsApp now</button>
                <button className="btn btn-ghost btn-block" id="modalDoneBtn" type="button" style={{ marginTop: 10 }} onClick={onClose}>Got it! 🎉</button>
            </div>
        </div>
    );
};

export default Success;
