import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Code2,
  Compass,
  Play,
  Table2,
  Target,
} from "lucide-react";

export type PatternHubSection =
  | "overview"
  | "practice"
  | "learn"
  | "templates"
  | "visualizer"
  | "dry-runs"
  | "mistakes"
  | "progress";

interface PatternHubNavProps {
  topicSlug: string;
  topicName: string;
  patternSlug: string;
  patternName: string;
  activeSection: PatternHubSection;
  sectionTitle?: string;
  sectionSubtitle?: string;
  prevLink?: { label: string; href: string };
  nextLink?: { label: string; href: string };
}

export function PatternHubNav({
  topicSlug,
  topicName,
  patternSlug,
  patternName,
  activeSection,
  sectionTitle,
  sectionSubtitle,
}: PatternHubNavProps) {
  const baseHref = `/patterns/${topicSlug}/${patternSlug}`;

  const tabs: Array<{
    id: PatternHubSection;
    label: string;
    href: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "overview", label: "Overview", href: baseHref, Icon: Compass },
    { id: "practice", label: "Practice", href: `${baseHref}/practice`, Icon: Target },
    { id: "learn", label: "Learn", href: `${baseHref}/learn`, Icon: BookOpen },
    { id: "templates", label: "Templates", href: `${baseHref}/templates`, Icon: Code2 },
    { id: "visualizer", label: "Visualiser", href: `${baseHref}/visualizer`, Icon: Play },
    { id: "dry-runs", label: "Dry Runs", href: `${baseHref}/dry-runs`, Icon: Table2 },
    { id: "mistakes", label: "Mistakes", href: `${baseHref}/mistakes`, Icon: AlertTriangle },
    { id: "progress", label: "My Progress", href: `${baseHref}/progress`, Icon: BarChart3 },
  ];

  const activeTab = tabs.find((t) => t.id === activeSection);

  return (
    <header className="space-y-4 border-b border-[var(--border)] pb-5 sm:pb-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]">
        <Link href="/" className="hover:text-[var(--text)]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/topics" className="hover:text-[var(--text)]">
          Topics
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/topics/${topicSlug}`} className="hover:text-[var(--text)]">
          {topicName}
        </Link>
        <span aria-hidden="true">/</span>
        {activeSection === "overview" ? (
          <span className="text-[var(--text)]">{patternName}</span>
        ) : (
          <>
            <Link href={baseHref} className="hover:text-[var(--text)]">
              {patternName}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[var(--text)]">{activeTab?.label}</span>
          </>
        )}
      </nav>

      {activeSection !== "overview" ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
          <div className="min-w-0">
            <Link
              href={baseHref}
              className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--accent)] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to {patternName} Overview</span>
            </Link>
            <h1 className="text-2xl leading-tight text-[var(--text)] sm:text-4xl">
              {sectionTitle ?? `${patternName}: ${activeTab?.label}`}
            </h1>
            {sectionSubtitle ? (
              <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">
                {sectionSubtitle}
              </p>
            ) : null}
          </div>

          {activeSection !== "practice" ? (
            <Link
              href={`${baseHref}/practice`}
              className="btn-3d btn-3d-primary min-h-[42px] shrink-0 justify-center px-4 py-2 text-xs sm:text-sm"
            >
              <Target className="h-4 w-4" />
              <span>Practice This Pattern</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </div>
      ) : null}

      <nav
        aria-label="Pattern hub navigation"
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pt-1"
      >
        {tabs.map((tab) => {
          const isCurrent = tab.id === activeSection;
          const Icon = tab.Icon;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isCurrent ? "page" : undefined}
              className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[8px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                isCurrent
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                  : tab.id === "practice"
                  ? "border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--accent)] hover:border-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

export function PatternSectionFooterNav({
  topicSlug,
  patternSlug,
  prev,
  next,
}: {
  topicSlug: string;
  patternSlug: string;
  prev?: { label: string; href: string };
  next?: { label: string; href: string };
}) {
  const baseHref = `/patterns/${topicSlug}/${patternSlug}`;

  return (
    <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          href={baseHref}
          className="btn-3d btn-3d-secondary min-h-[40px] px-4 py-2 text-xs"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Overview</span>
        </Link>
        {prev ? (
          <Link
            href={prev.href}
            className="btn-3d btn-3d-secondary min-h-[40px] px-4 py-2 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{prev.label}</span>
          </Link>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {next ? (
          <Link
            href={next.href}
            className="btn-3d btn-3d-secondary min-h-[40px] px-4 py-2 text-xs"
          >
            <span>{next.label}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : null}
        <Link
          href={`${baseHref}/practice`}
          className="btn-3d btn-3d-primary min-h-[40px] px-4 py-2 text-xs"
        >
          <Target className="h-3.5 w-3.5" />
          <span>Practice This Pattern</span>
        </Link>
      </div>
    </div>
  );
}
