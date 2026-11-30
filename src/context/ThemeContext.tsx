"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (pref: ThemePreference) => void;
}

const STORAGE_KEY = "dsa_nexus_theme";

const ThemeContext = createContext<ThemeContextValue | null>(null);

function resolveSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as ThemePreference | null;
      const initialPref: ThemePreference =
        saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
      setPreference(initialPref);
      const nextResolved = initialPref === "system" ? resolveSystemTheme() : initialPref;
      setResolvedTheme(nextResolved);
      document.documentElement.dataset.theme = nextResolved;
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => {
      const nextResolved = preference === "system" ? resolveSystemTheme() : preference;
      setResolvedTheme(nextResolved);
      document.documentElement.dataset.theme = nextResolved;
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [preference]);

  const setTheme = (nextPref: ThemePreference) => {
    setPreference(nextPref);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextPref);
    } catch {
      // Ignore storage errors
    }
    const nextResolved = nextPref === "system" ? resolveSystemTheme() : nextPref;
    setResolvedTheme(nextResolved);
    document.documentElement.dataset.theme = nextResolved;
  };

  return (
    <ThemeContext.Provider value={{ preference, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}
