const FAQ = () => {
    return (
        <section className="section container" id="faq">
            <h2 className="section-title reveal">Frequently asked questions</h2>
            <div className="faq">
                <details className="reveal"><summary>What’s the minimum order?</summary><p>4 eggs. You can order any quantity above that, up to what’s in stock.</p></details>
                <details className="reveal"><summary>How much does it cost?</summary><p>৳12 per egg plus a flat ৳5 delivery charge. For 10 eggs: 10 × ৳12 = ৳120 + ৳5 = <strong>৳125</strong>. The total updates live as you choose quantity.</p></details>
                <details className="reveal"><summary>Which payment methods are accepted?</summary><p>Cash on Delivery, bKash, and Nagad. For bKash/Nagad, send money using the QR or payout number shown, then enter your payment details.</p></details>
                <details className="reveal"><summary>How do I actually place my order?</summary><p>Fill in your name, phone, and address, choose payment, then tap “Place order”. We open WhatsApp with your full order — press send to share it with the shop. We’ll contact you to confirm.</p></details>
                <details className="reveal"><summary>What does the 3D tray display show?</summary><p>Exactly how many eggs are currently available. You can drag to rotate and zoom. Stock updates after each order.</p></details>
                <details className="reveal"><summary>Are my details safe?</summary><p>This is a frontend-only site. Your order details are sent to the shop over WhatsApp; stock is kept in your browser’s local storage, not on a server. Don’t rely on it for real payment security — confirm with the seller.</p></details>
            </div>
        </section>
    );
};

export default FAQ;
