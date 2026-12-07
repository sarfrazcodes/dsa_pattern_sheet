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
  Lock,
  LogIn,
  LogOut,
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
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";
import { LinkPendingDot, NavigationProgressBar } from "@/components/ui/NavigationProgressBar";
import { useAuth } from "@/context/AuthContext";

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
      { href: "/profile", label: "Profile", icon: User },
      { href: "/connected-accounts", label: "Connected Accounts", icon: Link2 },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isConfigured, user, profile, signOut } = useAuth();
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
      <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--text)] transition-colors">
        <NavigationProgressBar />
        <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/92 backdrop-blur-sm">
          <div className="mx-auto flex max-w-[1520px] items-center justify-between px-4 py-3.5 sm:px-8 lg:px-12">
            <Link href="/" className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-[var(--accent)] font-mono text-xs font-semibold text-[var(--accent-fg)]">
                GD
              </span>
              <div>
                <span className="font-serif text-xl tracking-tight text-[var(--text)]">
                  GrabDSA
                </span>
                <span className="ml-2 hidden rounded bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)] sm:inline-block">
                  Pattern Lab
                </span>
              </div>
            </Link>

            <nav
              aria-label="Primary Navigation"
              className="hidden items-center gap-6 text-[15px] font-medium md:flex"
            >
              <Link
                href="/topics"
                className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text)]"
              >
                Explore Topics
              </Link>
              <Link
                href="/pattern-recognition"
                className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text)]"
              >
                Pattern Recognition
              </Link>
              <Link
                href="/questions"
                className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text)]"
              >
                Question Bank
              </Link>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Search</span>
                <kbd className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[10px]">
                  ⌘K
                </kbd>
              </button>
              <ThemeSwitcher />
              <Link href="/dashboard" className="btn-3d btn-3d-primary px-4 py-2 text-sm">
                Open Workspace
              </Link>
            </nav>

            <div className="flex items-center gap-2 md:hidden">
              <ThemeSwitcher compact />
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search curriculum"
                className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text)]"
              >
                <Search className="h-4 w-4" />
              </button>
              <Link href="/dashboard" className="btn-3d btn-3d-primary px-3.5 py-2 text-xs">
                Workspace
              </Link>
            </div>
          </div>
        </header>

        <main className="animate-editorial-in overflow-x-hidden px-4 py-8 sm:px-8 lg:px-12">{children}</main>
        <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--text)] transition-colors">
      <NavigationProgressBar />
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg)]/92 px-4 py-3 backdrop-blur-sm lg:hidden">
        <Link href="/" className="flex items-center gap-2.5 font-serif text-lg text-[var(--text)]">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] bg-[var(--accent)] font-mono text-xs text-[var(--accent-fg)]">
            GD
          </span>
          <span>GrabDSA</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeSwitcher compact />
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search curriculum"
            className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text)] hover:bg-[var(--surface-2)]"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text)] hover:bg-[var(--surface-2)]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <nav
            aria-label="Mobile Navigation"
            className="flex h-full w-[min(18rem,85vw)] flex-col justify-between overflow-y-auto border-r border-[var(--border)] bg-[var(--bg)] p-5 pt-20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              {NAV_SECTIONS.map((section) => (
                <div key={section.title}>
                  <div className="mb-2 px-3 text-xs font-semibold text-[var(--text-secondary)]">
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
                                ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                                : "text-[var(--text)] hover:bg-[var(--surface-2)]"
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

            <div className="space-y-3 border-t border-[var(--border)] pt-4">
              <div>
                <div className="mb-2 text-xs font-medium text-[var(--text-secondary)]">Theme</div>
                <ThemeSwitcher />
              </div>

              <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]">
                    <User className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[var(--text)]">
                      {user ? profile?.displayName ?? user.email : "Guest User"}
                    </div>
                    <div className="truncate text-[11px] text-[var(--text-secondary)]">
                      {user
                        ? profile?.role === "admin"
                          ? "Cloud · Admin"
                          : "Cloud Synced"
                        : isConfigured
                        ? "Read-Only Preview"
                        : "Local Demo Mode"}
                    </div>
                  </div>
                </div>

                {isConfigured ? (
                  user ? (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        void signOut();
                      }}
                      title="Sign out"
                      aria-label="Sign out"
                      className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  ) : (
                    <Link
                      href={`/login?redirect=${encodeURIComponent(pathname || "/dashboard")}`}
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center gap-1 rounded-[6px] bg-[var(--accent)] px-2.5 py-1 text-xs font-medium text-[var(--accent-fg)]"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      <span>Sign In</span>
                    </Link>
                  )
                ) : null}
              </div>
            </div>
          </nav>
        </div>
      ) : null}

      <div className="mx-auto flex max-w-[1860px]">
        {/* Collapsible Desktop Sidebar */}
        <aside
          className={`hidden shrink-0 border-r border-[var(--border)] bg-[var(--bg)] transition-all duration-200 lg:sticky lg:top-0 lg:flex lg:h-[100dvh] lg:flex-col lg:justify-between ${
            collapsed ? "w-[72px] p-3" : "w-[248px] p-4"
          }`}
        >
          <div>
            <div className="mb-5 flex items-center justify-between gap-2">
              <Link href="/" className="flex items-center gap-2.5 overflow-hidden px-1">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--accent)] font-mono text-xs font-semibold text-[var(--accent-fg)]">
                  GD
                </span>
                {!collapsed ? (
                  <div>
                    <div className="font-serif text-lg leading-tight text-[var(--text)]">
                      GrabDSA
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      Pattern Laboratory
                    </div>
                  </div>
                ) : null}
              </Link>
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="rounded-[6px] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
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
              className={`mb-6 flex w-full items-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)] ${
                collapsed ? "justify-center" : "justify-between"
              }`}
              title="Search (Ctrl+K)"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5 shrink-0" />
                {!collapsed ? <span>Quick search...</span> : null}
              </span>
              {!collapsed ? (
                <kbd className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                  ⌘K
                </kbd>
              ) : null}
            </button>

            <nav aria-label="Main Navigation" className="space-y-5">
              {NAV_SECTIONS.map((section) => (
                <div key={section.title}>
                  {!collapsed ? (
                    <div className="mb-1.5 px-2.5 text-xs font-semibold text-[var(--text-secondary)]">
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
                                ? "bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs"
                                : "text-[var(--text)] hover:bg-[var(--surface-2)]"
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            {!collapsed ? <span>{item.label}</span> : null}
                            {!collapsed ? <LinkPendingDot /> : null}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className="space-y-3 border-t border-[var(--border)] pt-4">
            <div className={collapsed ? "flex justify-center" : ""}>
              <ThemeSwitcher compact={collapsed} />
            </div>

            <div
              className={`flex items-center justify-between gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-2.5 ${
                collapsed ? "justify-center" : ""
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]">
                  <User className="h-3.5 w-3.5" />
                </div>
                {!collapsed ? (
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[var(--text)]">
                      {user ? profile?.displayName ?? user.email : "Owner Lab"}
                    </div>
                    <div className="truncate text-[11px] text-[var(--text-secondary)]">
                      {user
                        ? profile?.role === "admin"
                          ? "Cloud · Admin"
                          : "Cloud Synced"
                        : isConfigured
                        ? "Guest (Public)"
                        : "Local Demo Mode"}
                    </div>
                  </div>
                ) : null}
              </div>

              {!collapsed && isConfigured ? (
                user ? (
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    title="Sign out"
                    aria-label="Sign out"
                    className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <Link
                    href="/login"
                    title="Sign in"
                    aria-label="Sign in"
                    className="rounded p-1 text-[var(--accent)] hover:bg-[var(--surface-2)]"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                  </Link>
                )
              ) : null}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main
          key={pathname}
          className="animate-editorial-in w-full min-w-0 flex-1 overflow-x-hidden px-[clamp(1rem,3vw,2.75rem)] py-5 sm:py-6 lg:py-8"
        >
          <div className="mx-auto w-full max-w-[1550px]">
            {isConfigured && !user ? (
              <div className="mb-5 flex flex-col gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5 sm:items-center">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)] sm:mt-0" />
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                    <strong className="font-semibold text-[var(--text)]">Guest Mode:</strong>{" "}
                    Curriculum is read-only. Sign in to mark problems Solved, save notes, and
                    track your progress.
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    href={`/login?redirect=${encodeURIComponent(pathname || "/dashboard")}`}
                    className="btn-3d btn-3d-primary px-3 py-1.5 text-xs"
                  >
                    Sign In
                  </Link>
                  <Link
                    href={`/register?redirect=${encodeURIComponent(pathname || "/dashboard")}`}
                    className="btn-3d btn-3d-secondary px-3 py-1.5 text-xs"
                  >
                    Sign Up
                  </Link>
                </div>
              </div>
            ) : null}
            {children}
          </div>
        </main>
      </div>

      <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
