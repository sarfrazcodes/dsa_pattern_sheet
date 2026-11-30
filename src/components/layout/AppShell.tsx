"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  LayoutDashboard,
  Link2,
  ListChecks,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Search,
  Settings,
  User,
  X,
} from "lucide-react";
import { CommandSearchModal } from "./CommandSearchModal";

const NAV_SECTIONS = [
  {
    title: "Workspace",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/pattern-recognition", label: "Pattern Recognition", icon: Compass },
      { href: "/revision", label: "Revision", icon: RotateCcw },
    ],
  },
  {
    title: "Curriculum",
    items: [
      { href: "/topics", label: "Explore Topics", icon: BookOpen },
      { href: "/questions", label: "Question Bank", icon: ListChecks },
    ],
  },
  {
    title: "Account",
    items: [
      { href: "/connected-accounts", label: "Connected Accounts", icon: Link2 },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const isLanding = pathname === "/";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isActive = (href: string) => {
    if (href === "/topics") {
      return (
        pathname === "/topics" ||
        pathname.startsWith("/topics/") ||
        pathname.startsWith("/patterns/")
      );
    }
    if (href === "/pattern-recognition") {
      return pathname === "/pattern-recognition" || pathname === "/recognition";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (isLanding) {
    return (
      <div className="min-h-screen bg-[#F4F3EE] text-[#202922]">
        <header className="sticky top-0 z-30 border-b border-[#E3E1D8] bg-[#F4F3EE]/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-[1520px] items-center justify-between px-4 py-4 sm:px-8 lg:px-12">
            <Link href="/" className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#263F34] font-mono text-xs font-semibold text-[#F4F3EE]">
                DN
              </span>
              <div>
                <span className="font-serif text-xl tracking-tight text-[#202922]">DSA Nexus</span>
                <span className="ml-2 hidden rounded bg-[#E3E1D8]/70 px-2 py-0.5 font-mono text-[11px] text-[#68716A] sm:inline-block">
                  Pattern Lab
                </span>
              </div>
            </Link>

            <nav aria-label="Primary Navigation" className="hidden items-center gap-7 text-[15px] font-medium md:flex">
              <Link href="/topics" className="text-[#68716A] transition-colors hover:text-[#202922]">
                Explore Topics
              </Link>
              <Link
                href="/pattern-recognition"
                className="text-[#68716A] transition-colors hover:text-[#202922]"
              >
                Pattern Recognition
              </Link>
              <Link href="/questions" className="text-[#68716A] transition-colors hover:text-[#202922]">
                Question Bank
              </Link>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-2 rounded-[8px] border border-[#E3E1D8] bg-white px-3 py-1.5 text-xs text-[#68716A] transition-colors hover:border-[#456454] hover:text-[#202922]"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Search</span>
                <kbd className="rounded bg-[#F4F3EE] px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd>
              </button>
              <Link
                href="/dashboard"
                className="rounded-[8px] bg-[#263F34] px-4 py-2 text-sm font-medium text-[#F4F3EE] transition-colors hover:bg-[#456454]"
              >
                Open Workspace
              </Link>
            </nav>

            <div className="flex items-center gap-2 md:hidden">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search curriculum"
                className="rounded-[8px] border border-[#E3E1D8] bg-white p-2 text-[#202922]"
              >
                <Search className="h-4 w-4" />
              </button>
              <Link
                href="/dashboard"
                className="rounded-[8px] bg-[#263F34] px-3.5 py-2 text-xs font-medium text-[#F4F3EE]"
              >
                Workspace
              </Link>
            </div>
          </div>
        </header>

        <main className="animate-editorial-in px-4 py-8 sm:px-8 lg:px-12">{children}</main>
        <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F3EE] text-[#202922]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E3E1D8] bg-[#F4F3EE]/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <Link href="/" className="flex items-center gap-2.5 font-serif text-lg text-[#202922]">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#263F34] font-mono text-xs text-[#F4F3EE]">
            DN
          </span>
          <span>DSA Nexus</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search curriculum"
            className="rounded-[8px] border border-[#E3E1D8] bg-white p-2 text-[#202922] hover:bg-[#EAE8E0]"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="rounded-[8px] border border-[#E3E1D8] bg-white p-2 text-[#202922] hover:bg-[#EAE8E0]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-20 bg-[#202922]/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <nav
            aria-label="Mobile Navigation"
            className="h-full w-72 overflow-y-auto border-r border-[#E3E1D8] bg-[#F4F3EE] p-5 pt-20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              {NAV_SECTIONS.map((section) => (
                <div key={section.title}>
                  <div className="mb-2 px-3 text-xs font-semibold text-[#68716A]">
                    {section.title}
                  </div>
                  <ul className="space-y-1">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.href);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center gap-3 rounded-[8px] px-3 py-2.5 text-sm font-medium transition-colors ${
                              active
                                ? "bg-[#263F34] text-[#F4F3EE]"
                                : "text-[#202922] hover:bg-[#EAE8E0]"
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{item.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
        </div>
      ) : null}

      <div className="mx-auto flex max-w-[1860px]">
        {/* Collapsible Desktop Sidebar (260px expanded / 72px collapsed) */}
        <aside
          className={`hidden shrink-0 border-r border-[#E3E1D8] bg-[#F4F3EE] transition-all duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between ${
            collapsed ? "w-[72px] p-3" : "w-[260px] p-5"
          }`}
        >
          <div>
            <div className="mb-5 flex items-center justify-between gap-2">
              <Link href="/" className="flex items-center gap-2.5 overflow-hidden px-1">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#263F34] font-mono text-xs font-semibold text-[#F4F3EE]">
                  DN
                </span>
                {!collapsed ? (
                  <div>
                    <div className="font-serif text-lg leading-tight text-[#202922]">
                      DSA Nexus
                    </div>
                    <div className="text-[11px] text-[#68716A]">Pattern Laboratory</div>
                  </div>
                ) : null}
              </Link>
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="rounded-[6px] p-1.5 text-[#68716A] hover:bg-[#EAE8E0] hover:text-[#202922]"
              >
                {collapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Search Access */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={`mb-6 flex w-full items-center rounded-[8px] border border-[#E3E1D8] bg-white px-3 py-2 text-xs text-[#68716A] transition-colors hover:border-[#456454] hover:text-[#202922] ${
                collapsed ? "justify-center" : "justify-between"
              }`}
              title="Search (Ctrl+K)"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5 shrink-0" />
                {!collapsed ? <span>Quick search...</span> : null}
              </span>
              {!collapsed ? (
                <kbd className="rounded bg-[#F4F3EE] px-1.5 py-0.5 font-mono text-[10px] text-[#68716A]">
                  ⌘K
                </kbd>
              ) : null}
            </button>

            <nav aria-label="Main Navigation" className="space-y-5">
              {NAV_SECTIONS.map((section) => (
                <div key={section.title}>
                  {!collapsed ? (
                    <div className="mb-1.5 px-2.5 text-xs font-semibold text-[#68716A]">
                      {section.title}
                    </div>
                  ) : null}
                  <ul className="space-y-1">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.href);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            title={collapsed ? item.label : undefined}
                            className={`flex items-center gap-3 rounded-[8px] px-3 py-2 text-[14px] font-medium transition-colors ${
                              collapsed ? "justify-center" : ""
                            } ${
                              active
                                ? "bg-[#263F34] text-[#F4F3EE]"
                                : "text-[#202922] hover:bg-[#EAE8E0]"
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            {!collapsed ? <span>{item.label}</span> : null}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className="border-t border-[#E3E1D8] pt-4">
            <div
              className={`flex items-center gap-2.5 rounded-[8px] border border-[#E3E1D8] bg-white p-2.5 ${
                collapsed ? "justify-center" : ""
              }`}
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#456454] text-white">
                <User className="h-3.5 w-3.5" />
              </div>
              {!collapsed ? (
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[#202922]">Owner Lab</div>
                  <div className="truncate text-[11px] text-[#68716A]">Local Demo Mode</div>
                </div>
              ) : null}
            </div>
          </div>
        </aside>

        {/* Main Content utilizing 1400–1520px desktop width */}
        <main
          key={pathname}
          className="animate-editorial-in min-w-0 flex-1 px-4 py-6 sm:px-8 lg:px-12 lg:py-9"
        >
          <div className="mx-auto max-w-[1480px]">{children}</div>
        </main>
      </div>

      <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
