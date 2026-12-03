import { useStock } from '../../context/StockContext.tsx';
import { money } from '../../lib/stock.ts';
import EggScene from '../three/EggScene.tsx';

const StockDisplay = () => {
    const { stock, available } = useStock();

    return (
        <section className="container" id="display">
            <div className="card reveal">
                <h2 className="section-title">Live stock &amp; interactive 3D trays</h2>
                <p className="section-subtitle" style={{ marginBottom: 8 }}>Watch exactly how many fresh eggs are available right now.</p>

                <div className="stock-dashboard" aria-label="Stock dashboard">
                    <div className="stock-card total">
                        <span className="stock-icon" aria-hidden="true">📦</span>
                        <span className="stock-label">Total Stock</span>
                        <span className="stock-value" id="totalStock">{stock.totalStock}</span>
                    </div>
                    <div className="stock-card sold">
                        <span className="stock-icon" aria-hidden="true">🛒</span>
                        <span className="stock-label">Sold</span>
                        <span className="stock-value" id="soldCount">{stock.soldCount}</span>
                    </div>
                    <div className="stock-card available">
                        <span className="stock-icon" aria-hidden="true">✅</span>
                        <span className="stock-label">Available</span>
                        <span className="stock-value" id="availableStock">{available}</span>
                    </div>
                    <div className="stock-card revenue">
                        <span className="stock-icon" aria-hidden="true">💰</span>
                        <span className="stock-label">Revenue</span>
                        <span className="stock-value" id="totalRevenue">{money(stock.revenue)}</span>
                    </div>
                </div>

                <div className="egg-display-section">
                    <EggScene available={available} />
                    <p className="tray-label">🥚 <strong id="displayStockCount">{available}</strong> eggs in stock</p>
                    <p className="display-hint">Drag to rotate · scroll/pinch to zoom</p>
                </div>
            </div>
        </section>
    );
};

export default StockDisplay;
