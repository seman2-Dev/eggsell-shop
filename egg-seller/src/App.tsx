import { useEffect } from 'react';
import Header from './components/layouts/Header.tsx';
import Footer from './components/layouts/Footer.tsx';
import Toasts from './components/layouts/Toasts.tsx';
import Hero from './components/Hero.tsx';
import StockDisplay from './components/sections/StockDisplay.tsx';
import Features from './components/sections/Features.tsx';
import HowItWork from './components/sections/HowItWork.tsx';
import Order from './components/sections/Order.tsx';
import FAQ from './components/sections/FAQ.tsx';
import { StockProvider } from './context/StockContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { ToastProvider } from './context/ToastContext.tsx';

/** Scroll-reveal: add `.in` to `.reveal` elements as they enter the viewport. */
function useScrollReveal() {
    useEffect(() => {
        const els = Array.from(document.querySelectorAll('.reveal'));
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced || !('IntersectionObserver' in window)) {
            els.forEach(el => el.classList.add('in'));
            return;
        }
        const obs = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
            });
        }, { threshold: 0.12 });
        els.forEach(el => obs.observe(el));
        return () => obs.disconnect();
    }, []);
}

function AppInner() {
    useScrollReveal();

    return (
        <>
            <a className="skip-link" href="#order">Skip to ordering</a>
            <span id="top" />
            <Header />
            <main>
                <Hero />
                <StockDisplay />
                <Features />
                <HowItWork />
                <Order />
                <FAQ />
            </main>
            <Footer />
            <Toasts />
        </>
    );
}

function App() {
    return (
        <ThemeProvider>
            <ToastProvider>
                <StockProvider>
                    <AppInner />
                </StockProvider>
            </ToastProvider>
        </ThemeProvider>
    );
}

export default App;
