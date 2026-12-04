import { useEffect } from 'react';
import type { ThemeMode } from '../types';

const THEME_COLOR = {
  light: '#eef3fa',
  dark: '#05080f',
};

/**
 * Applica il tema scelto alla radice del documento. Con "system" segue
 * prefers-color-scheme e si aggiorna quando il dispositivo cambia tema.
 */
export function useTheme(theme: ThemeMode): void {
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = () => {
      const resolved = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
      const root = document.documentElement;
      root.dataset.theme = resolved;
      root.style.colorScheme = resolved;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', THEME_COLOR[resolved]);
    };

    apply();
    if (theme !== 'system') return;

    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);
}
