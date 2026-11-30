"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  LayoutDashboard,
  Link2,
  ListChecks,
  Menu,
  RotateCcw,
  Settings,
  Sparkles,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/topics", label: "Explore Topics", icon: BookOpen },
  { href: "/pattern-recognition", label: "Pattern Recognition", icon: Compass },
  { href: "/revision", label: "Revision", icon: RotateCcw },
  { href: "/questions", label: "Question Bank", icon: ListChecks },
  { href: "/connected-accounts", label: "Connected Accounts", icon: Link2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/topics") {
      return pathname === "/topics" || pathname.startsWith("/topics/") || pathname.startsWith("/patterns/");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#292D29]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E4E1D9] bg-[#F6F5F0]/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <Link href="/" className="flex items-center gap-2 font-serif text-lg font-semibold text-[#292D29]">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#526B55] font-mono text-xs text-white">
            DN
          </span>
          <span>DSA Nexus</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="rounded border border-[#E4E1D9] bg-white p-2 text-[#292D29] hover:bg-[#EFECE4]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-20 bg-[#292D29]/20 lg:hidden" onClick={() => setMobileOpen(false)}>
          <nav
            aria-label="Mobile Navigation"
            className="h-full w-72 border-r border-[#E4E1D9] bg-[#F6F5F0] p-5 pt-20"
            onClick={(e) => e.stopPropagation()}
          >
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-[#526B55] text-white"
                          : "text-[#292D29] hover:bg-[#EFECE4]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      ) : null}

      <div className="mx-auto flex max-w-[1440px]">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[#E4E1D9] bg-[#F6F5F0] lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:p-5">
          <div>
            <Link href="/" className="mb-7 flex items-center gap-2.5 px-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-[#526B55] font-mono text-xs font-semibold text-white">
                DN
              </span>
              <div>
                <div className="font-serif text-lg font-semibold leading-tight text-[#292D29]">
                  DSA Nexus
                </div>
                <div className="text-[11px] text-[#777B73]">Pattern-First Mastery</div>
              </div>
            </Link>

            <nav aria-label="Main Navigation">
              <ul className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                          active
                            ? "bg-[#526B55] text-white"
                            : "text-[#292D29] hover:bg-[#EFECE4]"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div className="rounded-md border border-[#E4E1D9] bg-white p-3 text-xs text-[#777B73]">
            <div className="mb-1 flex items-center gap-1.5 font-medium text-[#292D29]">
              <Sparkles className="h-3.5 w-3.5 text-[#B8795B]" />
              <span>Local Demo Repository</span>
            </div>
            <p className="leading-relaxed">
              Milestone 1 saves progress in browser <code className="text-[11px]">localStorage</code>. Supabase cloud sync arrives in Milestone 2.
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
