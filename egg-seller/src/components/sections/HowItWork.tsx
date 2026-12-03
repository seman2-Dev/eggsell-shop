const HowItWork = () => {
    return (
        <section className="section container" id="how">
            <h2 className="section-title reveal">How ordering works</h2>
            <p className="section-subtitle reveal">Four simple steps.</p>
            <div className="steps">
                <div className="step reveal"><h3>Choose quantity</h3><p>Pick at least 4 eggs — use +/−, type, or quick-pick buttons.</p></div>
                <div className="step reveal"><h3>Enter details</h3><p>Name, phone, delivery address, and an optional note.</p></div>
                <div className="step reveal"><h3>Select payment</h3><p>Cash on Delivery, bKash, or Nagad. Scan QR or copy the payout number.</p></div>
                <div className="step reveal"><h3>Send on WhatsApp</h3><p>We open WhatsApp with your full order — just hit send. We confirm shortly.</p></div>
            </div>
        </section>
    );
};

export default HowItWork;
