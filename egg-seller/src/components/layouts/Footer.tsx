import { CONFIG } from '../../lib/config.ts';

const Footer = () => {
    const year = new Date().getFullYear();

    return (
        <footer className="footer" id="contact">
            <div className="container">
                <div className="footer-grid">
                    <div>
                        <div className="brand"><span className="brand-logo" aria-hidden="true">🥚</span><span className="brand-name">Egg<span className="accent">Cellent</span></span></div>
                        <p style={{ color: 'var(--text-muted)', marginTop: 12, fontSize: '0.92rem' }} id="footerTagline">{CONFIG.TAGLINE}</p>
                        <p style={{ marginTop: 10 }}><a className="btn btn-primary btn-sm" id="footerWhatsApp" href="#order">📲 Order on WhatsApp</a></p>
                    </div>
                    <div>
                        <h4>Quick links</h4>
                        <ul>
                            <li><a href="#order">Place an order</a></li>
                            <li><a href="#display">Live stock &amp; 3D</a></li>
                            <li><a href="#how">How it works</a></li>
                            <li><a href="#faq">FAQ</a></li>
                            <li><a href="/admin.html">Admin panel</a></li>
                            <li><a href="/success.html">Order success</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4>Contact</h4>
                        <ul>
                            <li>📞 <span id="footerHotline">{CONFIG.HOTLINE}</span></li>
                            <li>✉️ <a id="footerEmail" href={`mailto:${CONFIG.EMAIL}`}>{CONFIG.EMAIL}</a></li>
                            <li>📍 <span id="footerAddress">{CONFIG.ADDRESS}</span></li>
                            <li>📲 <a id="footerWaLink" href="#order">WhatsApp order</a></li>
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">© <span id="year">{year}</span> EggCellent. All farm-fresh goodness. · Frontend-only demo; confirm orders with the seller.</div>
            </div>
        </footer>
    );
};

export default Footer;
