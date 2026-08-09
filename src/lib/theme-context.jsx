"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

export const THEME_STORAGE_KEY = "theme";

/*
 * The `dark` class on <html> is the single source of truth, not React state.
 * The blocking script in the root layout sets it before paint, so there is no
 * window where React's copy and the DOM disagree — and nothing to re-sync in
 * an effect. React just subscribes.
 */
const listeners = new Set();
const subscribe = (onChange) => {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
};
const getSnapshot = () => (document.documentElement.classList.contains("dark") ? "dark" : "light");
// Matches the `dark` class the layout renders; React swaps to the real value
// after hydration without warning.
const getServerSnapshot = () => "dark";

export const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const mode = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setTheme = useCallback((next) => {
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private browsing / storage disabled — theme just won't persist.
    }
    listeners.forEach((notify) => notify());
  }, []);

  const value = useMemo(() => {
    const isDark = mode === "dark";
    return {
      mode,
      isDark,
      setTheme,
      toggleTheme: () => setTheme(isDark ? "light" : "dark"),
    };
  }, [mode, setTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

/** Named to avoid confusion with the removed MUI useTheme. */
export const useThemeMode = () => useContext(ThemeContext);
