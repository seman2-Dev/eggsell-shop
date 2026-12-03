import { useToastContext } from '../../context/ToastContext.tsx';

/** Renders the toast stack. Place once inside <ToastProvider>. */
const Toasts = () => {
    const { toasts } = useToastContext();
    return (
        <div className="toast-container" aria-live="polite" aria-atomic="true">
            {toasts.map((t) => (
                <div key={t.id} className={`toast ${t.type}${t.leaving ? ' leaving' : ''}`}>{t.message}</div>
            ))}
        </div>
    );
};

export default Toasts;
