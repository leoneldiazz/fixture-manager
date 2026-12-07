import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// Temas disponibles: cada id se corresponde con un bloque [data-theme="..."] en el CSS.
const THEMES = [
  { id: 'royal-light', label: 'Royal Purple Light' },
  { id: 'royal-dark', label: 'Royal Purple Dark' },
  { id: 'midnight-violet', label: 'Midnight Violet' },
  { id: 'lavender-breeze', label: 'Lavender Breeze' },
];

const STORAGE_KEY = 'fixture-theme';
const DEFAULT_THEME = 'royal-dark'; // tema inicial para quien entra por primera vez
const ThemeContext = createContext(null);

function readStoredTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return THEMES.some((t) => t.id === saved) ? saved : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readStoredTheme);

  // Sincroniza el tema con el DOM (atributo data-theme) y con localStorage.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* almacenamiento no disponible: se ignora */
    }
  }, [theme]);

  // useCallback: la función mantiene identidad estable entre renders.
  const setTheme = useCallback((id) => {
    if (THEMES.some((t) => t.id === id)) setThemeState(id);
  }, []);

  const value = useMemo(() => ({ theme, setTheme, themes: THEMES }), [theme, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// Hook de acceso al contexto.
// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme debe usarse dentro de <ThemeProvider>');
  return ctx;
}
