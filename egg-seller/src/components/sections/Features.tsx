const Features = () => {
    return (
        <section className="section container" id="features">
            <h2 className="section-title reveal">Why EggCellent?</h2>
            <p className="section-subtitle reveal">Everything a small farm needs, nothing it doesn't.</p>
            <div className="feature-grid">
                <article className="feature-card reveal">
                    <div className="feature-icon" aria-hidden="true">🥚</div>
                    <h3>Truly fresh</h3>
                    <p>Farm-to-door eggs, packed carefully in safe, sturdy packaging.</p>
                </article>
                <article className="feature-card reveal">
                    <div className="feature-icon" aria-hidden="true">📦</div>
                    <h3>Live stock</h3>
                    <p>See real availability, including an interactive 3D tray view, before you order.</p>
                </article>
                <article className="feature-card reveal">
                    <div className="feature-icon" aria-hidden="true">⚡</div>
                    <h3>One-tap ordering</h3>
                    <p>Pick a quantity, fill three fields, and send a ready-made order on WhatsApp.</p>
                </article>
                <article className="feature-card reveal">
                    <div className="feature-icon" aria-hidden="true">💰</div>
                    <h3>Clear pricing</h3>
                    <p>৳12 per egg + ৳5 delivery. No hidden fees. Total updates as you type.</p>
                </article>
                <article className="feature-card reveal">
                    <div className="feature-icon" aria-hidden="true">💳</div>
                    <h3>Pay your way</h3>
                    <p>Cash on Delivery, bKash, or Nagad — with QR + payout number for mobile pay.</p>
                </article>
                <article className="feature-card reveal">
                    <div className="feature-icon" aria-hidden="true">📲</div>
                    <h3>Direct to the shop</h3>
                    <p>Your order goes straight to the seller's WhatsApp. We contact you to confirm.</p>
                </article>
            </div>
        </section>
    );
};

export default Features;
