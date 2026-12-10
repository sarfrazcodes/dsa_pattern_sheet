"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Link2, SlidersHorizontal } from "lucide-react";

const SETTINGS_TABS = [
  {
    href: "/settings",
    label: "General & Preferences",
    icon: SlidersHorizontal,
  },
  {
    href: "/settings/integrations",
    label: "Integrations",
    icon: Link2,
  },
] as const;

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Settings sections"
      className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] pb-3"
    >
      {SETTINGS_TABS.map(({ href, label, icon: Icon }) => {
        const active =
          href === "/settings"
            ? pathname === "/settings"
            : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-[8px] border px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
              active
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]/50 hover:text-[var(--text)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
