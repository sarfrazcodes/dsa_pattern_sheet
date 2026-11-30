"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (pref: ThemePreference) => void;
}

const STORAGE_KEY = "dsa_nexus_theme";

const ThemeContext = createContext<ThemeContextValue | null>(null);

function resolveThemeValue(pref: ThemePreference): ResolvedTheme {
  if (pref === "light" || pref === "dark") return pref;
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyDomTheme(resolved: ResolvedTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");

  // Hydrate preference from localStorage once on mount
  useEffect(() => {
    let initialPref: ThemePreference = "system";
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark" || saved === "system") {
        initialPref = saved;
      }
    } catch {
      // Ignore storage access errors
    }
    setPreference(initialPref);
    const resolved = resolveThemeValue(initialPref);
    setResolvedTheme(resolved);
    applyDomTheme(resolved);
  }, []);

  // Listen to OS color-scheme changes when preference === "system"
  useEffect(() => {
    const resolved = resolveThemeValue(preference);
    setResolvedTheme(resolved);
    applyDomTheme(resolved);

    if (preference !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const next = resolveThemeValue("system");
      setResolvedTheme(next);
      applyDomTheme(next);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [preference]);

  const setTheme = useCallback((nextPref: ThemePreference) => {
    setPreference(nextPref);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextPref);
    } catch {
      // Ignore storage access errors
    }
    const resolved = resolveThemeValue(nextPref);
    setResolvedTheme(resolved);
    applyDomTheme(resolved);
  }, []);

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
