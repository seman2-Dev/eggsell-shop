import { useStock } from '../context/StockContext.tsx';
import { money, MIN_ORDER, PRICE_PER_EGG, DELIVERY_CHARGE } from '../lib/stock.ts';

const Hero = () => {
    const { available } = useStock();

    return (
        <section className="hero container">
            <span className="hero-egg" aria-hidden="true">🥚</span>
            <span className="hero-badge">✨ Fresh from farm • Home delivery</span>
            <h1 className="hero-title">Farm-fresh eggs,<br /><span className="gradient-text">delivered to your door</span></h1>
            <p className="hero-subtitle">
                Real free-range eggs, safe packaging, and payment your way.
                Order <strong>4 or more</strong> for just <strong id="heroPrice">{money(PRICE_PER_EGG)}</strong>/egg + <strong id="heroDelivery">{money(DELIVERY_CHARGE)}</strong> delivery — then send your order in one tap on WhatsApp.
            </p>
            <div className="hero-cta">
                <a className="btn btn-primary" href="#order">🛒 Place an order</a>
                <a className="btn btn-ghost" href="#how">See how it works</a>
            </div>
            <div className="hero-stats">
                <div className="hero-stat"><strong id="heroStatPrice">{money(PRICE_PER_EGG)}</strong><span>Per egg</span></div>
                <div className="hero-stat"><strong id="heroStatDelivery">{money(DELIVERY_CHARGE)}</strong><span>Delivery</span></div>
                <div className="hero-stat"><strong id="heroStock">{available}</strong><span>Eggs in stock</span></div>
                <div className="hero-stat"><strong id="heroStatMin">{MIN_ORDER}</strong><span>Minimum order</span></div>
            </div>
        </section>
    );
};

export default Hero;
