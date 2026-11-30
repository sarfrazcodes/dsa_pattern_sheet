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
      <div className="min-h-screen bg-[#F2EFE7] text-[#141B27]">
        <header className="sticky top-0 z-30 border-b border-[#DEDCD4] bg-[#F2EFE7]/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-8">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#141B27] font-mono text-xs font-semibold text-[#F2EFE7]">
                DN
              </span>
              <span className="font-serif text-lg font-semibold tracking-tight text-[#141B27]">
                DSA Nexus
              </span>
            </Link>

            <nav aria-label="Primary Navigation" className="hidden items-center gap-6 text-sm md:flex">
              <Link href="/topics" className="text-[#5E6875] transition-colors hover:text-[#141B27]">
                Explore Topics
              </Link>
              <Link
                href="/pattern-recognition"
                className="text-[#5E6875] transition-colors hover:text-[#141B27]"
              >
                Pattern Recognition
              </Link>
              <Link href="/questions" className="text-[#5E6875] transition-colors hover:text-[#141B27]">
                Question Bank
              </Link>
              <Link
                href="/dashboard"
                className="rounded-[6px] bg-[#141B27] px-3.5 py-1.5 text-xs font-medium text-[#F2EFE7] transition-colors hover:bg-[#222D3B]"
              >
                Open Workspace
              </Link>
            </nav>

            <div className="flex items-center gap-2 md:hidden">
              <Link
                href="/dashboard"
                className="rounded-[6px] bg-[#141B27] px-3 py-1.5 text-xs font-medium text-[#F2EFE7]"
              >
                Workspace
              </Link>
            </div>
          </div>
        </header>

        <main className="animate-editorial-in px-4 py-8 sm:px-8">{children}</main>
        <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2EFE7] text-[#141B27]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#DEDCD4] bg-[#F2EFE7]/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <Link href="/" className="flex items-center gap-2 font-serif text-lg font-semibold text-[#141B27]">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#141B27] font-mono text-xs text-[#F2EFE7]">
            DN
          </span>
          <span>DSA Nexus</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search curriculum"
            className="rounded-[6px] border border-[#DEDCD4] bg-white p-2 text-[#141B27] hover:bg-[#E9E5DB]"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="rounded-[6px] border border-[#DEDCD4] bg-white p-2 text-[#141B27] hover:bg-[#E9E5DB]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-20 bg-[#141B27]/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <nav
            aria-label="Mobile Navigation"
            className="h-full w-72 overflow-y-auto border-r border-[#DEDCD4] bg-[#F2EFE7] p-5 pt-20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              {NAV_SECTIONS.map((section) => (
                <div key={section.title}>
                  <div className="mb-2 px-3 font-mono text-[10px] uppercase tracking-widest text-[#5E6875]">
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
                            className={`flex items-center gap-3 rounded-[6px] px-3 py-2.5 text-sm font-medium transition-colors ${
                              active
                                ? "bg-[#141B27] text-[#F2EFE7]"
                                : "text-[#141B27] hover:bg-[#E9E5DB]"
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

      <div className="mx-auto flex max-w-[1440px]">
        {/* Collapsible Desktop Sidebar */}
        <aside
          className={`hidden shrink-0 border-r border-[#DEDCD4] bg-[#F2EFE7] transition-all duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between ${
            collapsed ? "w-[72px] p-3" : "w-64 p-5"
          }`}
        >
          <div>
            <div className="mb-5 flex items-center justify-between gap-2">
              <Link href="/" className="flex items-center gap-2.5 overflow-hidden px-1">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#141B27] font-mono text-xs font-semibold text-[#F2EFE7]">
                  DN
                </span>
                {!collapsed ? (
                  <div>
                    <div className="font-serif text-base font-semibold leading-tight text-[#141B27]">
                      DSA Nexus
                    </div>
                    <div className="text-[11px] text-[#5E6875]">Pattern Architecture</div>
                  </div>
                ) : null}
              </Link>
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="rounded p-1.5 text-[#5E6875] hover:bg-[#E9E5DB] hover:text-[#141B27]"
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
              className={`mb-6 flex w-full items-center rounded-[6px] border border-[#DEDCD4] bg-white px-2.5 py-2 text-xs text-[#5E6875] transition-colors hover:border-[#54718B] hover:text-[#141B27] ${
                collapsed ? "justify-center" : "justify-between"
              }`}
              title="Search (Ctrl+K)"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5 shrink-0" />
                {!collapsed ? <span>Quick search...</span> : null}
              </span>
              {!collapsed ? (
                <kbd className="rounded bg-[#F2EFE7] px-1.5 py-0.5 font-mono text-[10px] text-[#5E6875]">
                  ⌘K
                </kbd>
              ) : null}
            </button>

            <nav aria-label="Main Navigation" className="space-y-5">
              {NAV_SECTIONS.map((section) => (
                <div key={section.title}>
                  {!collapsed ? (
                    <div className="mb-1.5 px-2.5 font-mono text-[10px] uppercase tracking-widest text-[#5E6875]">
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
                            className={`flex items-center gap-3 rounded-[6px] px-2.5 py-2 text-sm font-medium transition-colors ${
                              collapsed ? "justify-center" : ""
                            } ${
                              active
                                ? "bg-[#141B27] text-[#F2EFE7]"
                                : "text-[#141B27] hover:bg-[#E9E5DB]"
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

          {/* User Profile / Demo Mode Area */}
          <div className="border-t border-[#DEDCD4] pt-4">
            <div
              className={`flex items-center gap-2.5 rounded-[6px] bg-white p-2.5 border border-[#DEDCD4] ${
                collapsed ? "justify-center" : ""
              }`}
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#54718B] text-white">
                <User className="h-3.5 w-3.5" />
              </div>
              {!collapsed ? (
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-[#141B27]">Owner Workspace</div>
                  <div className="truncate text-[10px] text-[#5E6875]">Local Demo Mode</div>
                </div>
              ) : null}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main
          key={pathname}
          className="animate-editorial-in min-w-0 flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-8"
        >
          {children}
        </main>
      </div>

      <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
