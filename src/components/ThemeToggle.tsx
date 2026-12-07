import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

export const ThemeToggle: React.FC<{ variant?: 'header' | 'surface' }> = ({
  variant = 'header',
}) => {
  const { isDark, toggleTheme } = useTheme();
  const { lang } = useLanguage();

  const label = isDark
    ? lang === 'ar'
      ? 'التبديل للوضع الفاتح'
      : 'Switch to Light Mode'
    : lang === 'ar'
      ? 'التبديل للوضع الداكن'
      : 'Switch to Dark Mode';

  const baseClass =
    variant === 'header'
      ? 'p-2 rounded-xl border border-silver-400/40 dark:border-dark-border bg-white/8 dark:bg-dark-elevated text-white dark:text-dark-text hover:bg-white/15 dark:hover:bg-dark-card transition-all duration-200 cursor-pointer'
      : 'p-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text hover:bg-surface-50 dark:hover:bg-dark-card transition-all duration-200 cursor-pointer';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={baseClass}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-dark-primary" />
      ) : (
        <Moon className="w-4 h-4 text-silver-300" />
      )}
    </button>
  );
};
