import { useTheme } from '../../context/ThemeContext.tsx';

const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();
    const dark = theme === 'dark';
    return (
        <button
            className="theme-toggle"
            id="themeToggle"
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            title="Toggle dark mode"
        >
            {dark ? '☀️' : '🌙'}
        </button>
    );
};

export default ThemeToggle;
