import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('tf_theme_v2') || 'cream');

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('cream', 'espresso', 'dark', 'light');
    root.classList.add(theme);
    localStorage.setItem('tf_theme_v2', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'cream' ? 'espresso' : 'cream'));

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
