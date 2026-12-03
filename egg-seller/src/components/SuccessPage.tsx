import { ThemeProvider } from '../context/ThemeContext.tsx';

/** Standalone order-success page (multi-page Vite entry /success.html). */
const SuccessPageInner = () => (
    <div className="success-page">
        <div className="success-card">
            <div className="success-icon" aria-hidden="true">🥚✨</div>
            <h1>Order placed!</h1>
            <p>Thank you for choosing EggCellent. We'll contact you within <strong>15 minutes</strong> to confirm your order.</p>
            <div className="order-note" style={{ marginBottom: 22 }}>
                <span aria-hidden="true">📲</span>
                <span>If a WhatsApp tab didn't open, please send your order message to the shop manually.</span>
            </div>
            <a href="/index.html" className="btn btn-primary btn-block">← Order more eggs</a>
        </div>
    </div>
);

const SuccessPage = () => (
    <ThemeProvider>
        <SuccessPageInner />
    </ThemeProvider>
);

export default SuccessPage;
