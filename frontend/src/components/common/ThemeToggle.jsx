import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle({ variant = 'bordered', size = 'md' }) {
  const { isDark, toggleTheme } = useTheme();

  const sizeClass =
    size === 'sm'
      ? 'w-8 h-8'
      : size === 'lg'
        ? 'w-10 h-10'
        : 'w-9 h-9';
  const variantClass =
    variant === 'bordered'
      ? 'border border-outline-variant dark:border-on-surface-variant text-on-surface-variant dark:text-surface hover:bg-surface-container dark:hover:bg-on-surface-variant'
      : 'text-on-surface-variant dark:text-outline-variant hover:bg-surface-container dark:hover:bg-on-surface-variant hover:text-on-surface dark:hover:text-surface';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`inline-flex items-center justify-center ${sizeClass} rounded-full ${variantClass} focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change shrink-0`}
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        {isDark ? 'light_mode' : 'dark_mode'}
      </span>
    </button>
  );
}
