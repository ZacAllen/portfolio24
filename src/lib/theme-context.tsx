"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";

export const THEME_STORAGE_KEY = "theme";

export type ThemeMode = "light" | "dark";

export interface ThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

/*
 * The `dark` class on <html> is the single source of truth, not React state.
 * The blocking script in the root layout sets it before paint, so there is no
 * window where React's copy and the DOM disagree — and nothing to re-sync in
 * an effect. React just subscribes.
 */
const listeners = new Set<() => void>();
const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
};
const getSnapshot = (): ThemeMode => (document.documentElement.classList.contains("dark") ? "dark" : "light");
// Matches the `dark` class the layout renders; React swaps to the real value
// after hydration without warning.
const getServerSnapshot = (): ThemeMode => "dark";

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const mode = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setTheme = useCallback((next: ThemeMode) => {
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private browsing / storage disabled — theme just won't persist.
    }
    listeners.forEach((notify) => notify());
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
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

/**
 * Named to avoid confusion with the removed MUI useTheme. Throws outside the
 * provider so consumers get a non-null value instead of checking for one.
 */
export const useThemeMode = (): ThemeContextValue => {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useThemeMode must be used inside <ThemeProvider>");
  return value;
};
