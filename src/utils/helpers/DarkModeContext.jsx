"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import theme from "@/theme";

const LIGHT_TEXT = theme.palette.text.light;
const DARK_TEXT = theme.palette.text.dark;
const LIGHT_BG = theme.background.light;
const DARK_BG = theme.background.dark;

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

export const DarkModeContext = createContext(null);

export const DarkModeContextProvider = ({ children }) => {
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

  const isDarkMode = mode === "dark";

  const value = useMemo(
    () => ({
      mode,
      setTheme,
      toggleTheme: () => setTheme(isDarkMode ? "light" : "dark"),

      /*
       * Compat shim. Everything below re-derives what the old context stored
       * as three separate useState values that had to be hand-synced. MUI
       * components still read these; each disappears as Phase 2 migrates its
       * consumers, and the shim goes with the last of them.
       */
      isDarkMode,
      handleDarkMode: (next) => setTheme(next ?? (isDarkMode ? "light" : "dark")),
      textColor: isDarkMode ? LIGHT_TEXT : DARK_TEXT,
      background: isDarkMode ? DARK_BG : LIGHT_BG,
      lighttext: LIGHT_TEXT,
      darktext: DARK_TEXT,
    }),
    [mode, isDarkMode, setTheme],
  );

  return <DarkModeContext.Provider value={value}>{children}</DarkModeContext.Provider>;
};

/** Named to avoid colliding with MUI's useTheme, still imported in several files. */
export const useThemeMode = () => useContext(DarkModeContext);
