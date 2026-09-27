import { create } from 'zustand';

type Theme = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export const useThemeStore = create<ThemeState>((set, get) => {
  const initialTheme: Theme = (localStorage.getItem('nexo_theme') as Theme) || 'system';
  const resolved = initialTheme === 'system' ? getSystemTheme() : initialTheme;

  // Apply to DOM
  if (typeof document !== 'undefined') {
    if (resolved === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  return {
    theme: initialTheme,
    resolvedTheme: resolved,

    setTheme: (theme: Theme) => {
      localStorage.setItem('nexo_theme', theme);
      const resolved = theme === 'system' ? getSystemTheme() : theme;

      if (resolved === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }

      set({ theme, resolvedTheme: resolved });
    },

    toggleTheme: () => {
      const current = get().resolvedTheme;
      const next = current === 'dark' ? 'light' : 'dark';
      get().setTheme(next);
    }
  };
});
