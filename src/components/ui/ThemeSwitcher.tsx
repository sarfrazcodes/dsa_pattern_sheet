"use client";

import React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { type ThemePreference, useTheme } from "@/context/ThemeContext";

export function ThemeSwitcher({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { preference, resolvedTheme, setTheme } = useTheme();

  if (compact) {
    const nextMap: Record<ThemePreference, ThemePreference> = {
      light: "dark",
      dark: "system",
      system: "light",
    };
    const Icon = preference === "system" ? Monitor : resolvedTheme === "dark" ? Moon : Sun;
    return (
      <button
        type="button"
        onClick={() => setTheme(nextMap[preference])}
        aria-label={`Theme: ${preference}. Click to switch.`}
        title={`Theme: ${preference} (resolved: ${resolvedTheme})`}
        className="inline-flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--surface-2)] lg:h-8 lg:w-8 lg:min-h-0 lg:min-w-0"
      >
        <Icon className="h-4 w-4" />
      </button>
    );
  }

  const options: Array<{ id: ThemePreference; label: string; icon: typeof Sun }> = [
    { id: "light", label: "Light", icon: Sun },
    { id: "dark", label: "Dark", icon: Moon },
    { id: "system", label: "System", icon: Monitor },
  ];

  return (
    <div
      role="group"
      aria-label="Theme preference"
      className="inline-flex items-center rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-0.5 text-xs"
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = preference === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            aria-pressed={active}
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 font-medium transition-colors ${
              active
                ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
