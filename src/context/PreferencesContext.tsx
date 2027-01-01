"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type ThemeMode = "light" | "dark";
export type Language = "en" | "hi";

interface PreferencesContextValue {
  theme: ThemeMode;
  lang: Language;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  toggleLang: () => void;
  setLang: (lang: Language) => void;
  t: (en: string, hi: string) => string;
}

const THEME_KEY = "niradhi_theme";
const LANG_KEY = "niradhi_lang";

const PreferencesContext = createContext<PreferencesContextValue>({
  theme: "light",
  lang: "en",
  toggleTheme: () => {},
  setTheme: () => {},
  toggleLang: () => {},
  setLang: () => {},
  t: (en) => en,
});

function applyThemeClass(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (mode === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const savedTheme = window.localStorage.getItem(THEME_KEY);
        if (savedTheme === "dark" || savedTheme === "light") {
          setThemeState(savedTheme);
          applyThemeClass(savedTheme);
        }
        const savedLang = window.localStorage.getItem(LANG_KEY);
        if (savedLang === "hi" || savedLang === "en") {
          setLangState(savedLang);
        }
      } catch {
        // ignore storage errors
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    applyThemeClass(mode);
    try {
      window.localStorage.setItem(THEME_KEY, mode);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      applyThemeClass(next);
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    try {
      window.localStorage.setItem(LANG_KEY, nextLang);
    } catch {
      // ignore
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: Language = prev === "en" ? "hi" : "en";
      try {
        window.localStorage.setItem(LANG_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const t = useCallback((en: string, hi: string) => (lang === "hi" ? hi : en), [lang]);

  return (
    <PreferencesContext.Provider
      value={{ theme, lang, toggleTheme, setTheme, toggleLang, setLang, t }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
