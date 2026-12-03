import { useState } from 'react';
import ThemeToggle from './ThemeToggle.tsx';

const Header = () => {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    return (
        <header className="site-header" id="siteHeader">
            <div className="container">
                <a className="brand" href="#top" aria-label="EggCellent home" onClick={closeMenu}>
                    <span className="brand-logo" aria-hidden="true">🥚</span>
                    <span className="brand-name">Egg<span className="accent">Cellent</span></span>
                </a>

                <nav className={`nav${menuOpen ? ' open' : ''}`} id="nav" aria-label="Primary">
                    <a href="#display" onClick={closeMenu}>3D Display</a>
                    <a href="#features" onClick={closeMenu}>Why Us</a>
                    <a href="#how" onClick={closeMenu}>How It Works</a>
                    <a href="#order" onClick={closeMenu}>Order</a>
                    <a href="#faq" onClick={closeMenu}>FAQ</a>
                    <a href="#contact" onClick={closeMenu}>Contact</a>
                    <a className="nav-cta" href="#order" onClick={closeMenu}>🛒 Order Now</a>
                </nav>

                <div className="header-actions">
                    <ThemeToggle />
                    <a className="admin-link" href="/admin.html" aria-label="Shop owner admin panel" title="Admin panel">⚙️</a>
                    <button
                        className="nav-toggle"
                        id="navToggle"
                        type="button"
                        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                        aria-expanded={menuOpen}
                        aria-controls="nav"
                        onClick={() => setMenuOpen(o => !o)}
                    >
                        {menuOpen ? '✕' : '☰'}
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
