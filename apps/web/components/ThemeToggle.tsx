'use client';

import { useEffect, useState } from 'react';

const THEME_KEY = 'future-creator-theme';
const icons = {
  light: '☀️',
  dark: '🌙'
};

type Theme = 'light' | 'dark';

const getStoredTheme = (): Theme => {
  if (typeof window === 'undefined') return 'light';
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('light');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const initial = getStoredTheme();
    setTheme(initial);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.remove('dark');
    if (theme === 'dark') {
      root.classList.add('dark');
    }
    root.style.colorScheme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme, hydrated]);

  const icon = theme === 'dark' ? icons.light : icons.dark;

  return (
    <button
      type="button"
      onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      aria-label={`Activate ${theme === 'light' ? 'dark' : 'light'} mode`}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-lg transition hover:border-blue-200 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-blue-500 dark:hover:text-blue-300"
    >
      {hydrated ? icon : '···'}
    </button>
  );
}
