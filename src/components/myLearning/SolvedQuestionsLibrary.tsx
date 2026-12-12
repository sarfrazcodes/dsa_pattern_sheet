"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  ExternalLink,
  FileText,
  Filter,
  FolderOpen,
  Layers,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useDsa } from "@/context/DsaContext";
import type { Difficulty, Platform } from "@/domain/types";
import {
  buildSolvedLibraryData,
  filterAndSortSolvedItems,
  type SolvedMainTopicSummary,
  type SolvedPatternSummary,
  type SolvedSortMode,
} from "@/domain/solvedLibrary";
import { DifficultyBadge, PlatformBadge } from "@/components/ui/Badges";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { SolvedQuestionDetailPanel } from "./SolvedQuestionDetailPanel";

const PAGE_SIZE = 20;

export function SolvedQuestionsLibrary() {
  const router = useRouter();
  const { isLoading: authLoading, isConfigured, user } = useAuth();
  const { snapshot, isHydrated, loadState, loadError, retryLoad, isGuest } = useDsa();

  const [selectedGroupSlug, setSelectedGroupSlug] = useState<string>("all");
  const [selectedTpId, setSelectedTpId] = useState<string>("all");
  const [showAllPatterns, setShowAllPatterns] = useState<boolean>(false);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);

  const [query, setQuery] = useState<string>("");
  const [platformFilter, setPlatformFilter] = useState<"all" | Platform>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | Difficulty>("all");
  const [companyFilter, setCompanyFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SolvedSortMode>("recent");
  const [onlyWithNotes, setOnlyWithNotes] = useState<boolean>(false);
  const [showMobileFilters, setShowMobileFilters] = useState<boolean>(false);
  const [mobileTopicsOpen, setMobileTopicsOpen] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const scrollListRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!authLoading && isConfigured && !user) {
      router.replace("/login?redirect=/my-learning/solved");
    }
  }, [authLoading, isConfigured, user, router]);

  const library = useMemo(() => buildSolvedLibraryData(snapshot), [snapshot]);

  const activeGroup: SolvedMainTopicSummary | null = useMemo(() => {
    if (selectedGroupSlug === "all") return null;
    return library.mainTopics.find((t) => t.groupSlug === selectedGroupSlug) ?? null;
  }, [library.mainTopics, selectedGroupSlug]);

  const activePattern: SolvedPatternSummary | null = useMemo(() => {
    if (selectedTpId === "all") return null;
    for (const grp of library.mainTopics) {
      const hit = grp.patterns.find((p) => p.topicPatternId === selectedTpId);
      if (hit) return hit;
    }
    return null;
  }, [library.mainTopics, selectedTpId]);

  const scopedItems = useMemo(() => {
    if (activePattern) {
      return activePattern.solvedQuestionIds
        .map((qid) => library.byQuestionId.get(qid))
        .filter((x): x is NonNullable<typeof x> => Boolean(x));
    }
    if (activeGroup) {
      return activeGroup.solvedQuestionIds
        .map((qid) => library.byQuestionId.get(qid))
        .filter((x): x is NonNullable<typeof x> => Boolean(x));
    }
    return library.allSolvedItems;
  }, [library, activeGroup, activePattern]);

  const filteredItems = useMemo(
    () =>
      filterAndSortSolvedItems(scopedItems, {
        query,
        platform: platformFilter,
        difficulty: difficultyFilter,
        companyId: companyFilter,
        sortBy,
        onlyWithNotes,
      }),
    [scopedItems, query, platformFilter, difficultyFilter, companyFilter, sortBy, onlyWithNotes]
  );

  useEffect(() => {
    setPage(1);
  }, [selectedGroupSlug, selectedTpId, query, platformFilter, difficultyFilter, companyFilter, sortBy, onlyWithNotes]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const selectedDetailItem = selectedQuestionId
    ? library.byQuestionId.get(selectedQuestionId) ?? null
    : null;

  const hasActiveFilters =
    query.trim().length > 0 ||
    platformFilter !== "all" ||
    difficultyFilter !== "all" ||
    companyFilter !== "all" ||
    onlyWithNotes;

  const resetFilters = () => {
    setQuery("");
    setPlatformFilter("all");
    setDifficultyFilter("all");
    setCompanyFilter("all");
    setOnlyWithNotes(false);
  };

  if (authLoading || (isConfigured && !isHydrated && loadState === "loading")) {
    return (
      <div className="flex flex-1 min-h-0 items-center justify-center overflow-y-auto p-2">
        <div className="surface-panel flex min-h-[240px] w-full max-w-md flex-col items-center justify-center rounded-[12px] p-8 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" />
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            Loading your personal solved questions library...
          </p>
        </div>
      </div>
    );
  }

  if (isGuest) {
    return (
      <div className="flex flex-1 min-h-0 items-center justify-center overflow-y-auto p-2">
        <div className="surface-panel w-full max-w-lg rounded-[12px] p-8 text-center">
          <h1 className="font-serif text-2xl text-[var(--text)]">Sign in required</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Redirecting you to sign in so your personal solved problems and private notes stay protected.
          </p>
          <Link href="/login?redirect=/my-learning/solved" className="btn-3d btn-3d-primary mt-4 inline-flex px-4 py-2 text-xs">
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (loadState === "error") {
    return (
      <div className="flex flex-1 min-h-0 items-center justify-center overflow-y-auto p-2">
        <div className="surface-panel w-full max-w-lg rounded-[12px] p-8 text-center">
          <AlertTriangle className="mx-auto h-7 w-7 text-[var(--accent-secondary)]" />
          <h1 className="mt-3 font-serif text-xl text-[var(--text)]">
            Could not load your solved questions
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {loadError ?? "Network or database error while retrieving personal progress."}
          </p>
          <button
            type="button"
            onClick={retryLoad}
            className="btn-3d btn-3d-primary mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    scrollListRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-2.5 overflow-hidden sm:gap-3.5">
      {/* AREA A: Fixed Header, Statistics & Recently Solved */}
      <header className="solved-scroll-region max-lg:max-h-[38dvh] max-lg:overflow-y-auto shrink-0 space-y-2 border-b border-[var(--border)] pb-2.5 sm:space-y-3 sm:pb-3.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="mb-0.5 inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent)]">
              <BookmarkCheck className="h-3.5 w-3.5" />
              <span>Personal DSA Knowledge Library</span>
            </div>
            <h1 className="text-[22px] leading-tight text-[var(--text)] sm:text-3xl">
              My Solved Questions
            </h1>
            <p className="mt-0.5 max-w-2xl text-xs leading-snug text-[var(--text-secondary)] sm:text-sm">
              Your personal archive of solved DSA problems, notes, and learning progress.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              href="/questions"
              className="btn-3d btn-3d-secondary inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <span>Browse Question Bank</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/revision"
              className="btn-3d btn-3d-secondary inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Revision ({library.revisionScheduledCount})</span>
            </Link>
          </div>
        </div>

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          <div className="surface-panel rounded-[10px] px-2.5 py-2 sm:px-3.5 sm:py-2.5">
            <div className="text-[11px] text-[var(--text-secondary)]">Total Solved</div>
            <div className="mt-0.5 font-serif text-lg leading-tight text-[var(--accent)] sm:text-2xl">
              {library.totalSolvedCount}
            </div>
            <div className="mt-0.5 hidden text-[11px] text-[var(--text-secondary)] sm:block">
              Distinct solved problems
            </div>
          </div>

          <div className="surface-panel rounded-[10px] px-2.5 py-2 sm:px-3.5 sm:py-2.5">
            <div className="text-[11px] text-[var(--text-secondary)]">Topics Covered</div>
            <div className="mt-0.5 font-serif text-lg leading-tight text-[var(--text)] sm:text-2xl">
              {library.topicsWithSolvedCount}/9
            </div>
            <div className="mt-0.5 hidden text-[11px] text-[var(--text-secondary)] sm:block">
              Main curriculum areas
            </div>
          </div>

          <div className="surface-panel rounded-[10px] px-2.5 py-2 sm:px-3.5 sm:py-2.5">
            <div className="text-[11px] text-[var(--text-secondary)]">Patterns Solved</div>
            <div className="mt-0.5 font-serif text-lg leading-tight text-[var(--text)] sm:text-2xl">
              {library.patternsWithSolvedCount}
            </div>
            <div className="mt-0.5 hidden text-[11px] text-[var(--text-secondary)] sm:block">
              Active patterns practised
            </div>
          </div>

          <div className="surface-panel rounded-[10px] px-2.5 py-2 sm:px-3.5 sm:py-2.5">
            <div className="text-[11px] text-[var(--text-secondary)]">Saved Notes &amp; Code</div>
            <div className="mt-0.5 font-serif text-lg leading-tight text-[var(--accent-secondary)] sm:text-2xl">
              {library.totalNotesSavedCount}
            </div>
            <div className="mt-0.5 hidden text-[11px] text-[var(--text-secondary)] sm:block">
              With written takeaways
            </div>
          </div>
        </div>

        {/* Recently Solved Quick Access */}
        {library.recentlySolved.length > 0 && !selectedDetailItem ? (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap">
            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Recently Solved:
            </span>
            {library.recentlySolved.slice(0, 4).map((recent) => (
              <button
                key={recent.question.id}
                type="button"
                onClick={() => setSelectedQuestionId(recent.question.id)}
                className="inline-flex max-w-[190px] shrink-0 items-center gap-1.5 truncate rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-xs text-[var(--text)] transition-colors hover:border-[var(--accent)]"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                <span className="truncate">{recent.question.title}</span>
              </button>
            ))}
          </div>
        ) : null}
      </header>

      {/* Main Global Empty State (user hasn't solved any problems yet) */}
      {library.totalSolvedCount === 0 ? (
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-1">
          <div className="surface-panel w-full max-w-2xl rounded-[12px] p-8 text-center sm:p-12">
            <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
              <FolderOpen className="h-6 w-6" />
            </div>
            <h2 className="font-serif text-2xl text-[var(--text)]">No solved questions yet</h2>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              As soon as you mark a problem as <strong className="text-[var(--text)]">Solved</strong> in
              the Question Bank or inside any Pattern Guide, it appears here organized by Topic and Pattern alongside your personal notes and code.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link href="/topics" className="btn-3d btn-3d-primary px-5 py-2.5 text-xs">
                Explore 9 Curriculum Topics
              </Link>
              <Link href="/questions" className="btn-3d btn-3d-secondary px-5 py-2.5 text-xs">
                Open Question Bank
              </Link>
            </div>
          </div>
        </div>
      ) : selectedDetailItem ? (
        /* Personal Question Detail View (independently scrollable) */
        <div className="solved-scroll-region min-h-0 flex-1 overflow-y-auto overscroll-y-contain pr-1">
          <SolvedQuestionDetailPanel
            item={selectedDetailItem}
            onBack={() => setSelectedQuestionId(null)}
            backLabel={
              activePattern
                ? `Back to ${activePattern.patternName}`
                : activeGroup
                  ? `Back to ${activeGroup.name}`
                  : "Back to Solved Library"
            }
          />
        </div>
      ) : (
        /* TOPIC -> PATTERN -> SOLVED QUESTIONS Hierarchy */
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden lg:gap-4">
          {/* Mobile Compact Topic & Pattern Navigation (< 1024px) */}
          <div className="shrink-0 space-y-2 lg:hidden">
            <div className="surface-panel flex flex-wrap items-center gap-2 rounded-[10px] p-2">
              <select
                value={selectedGroupSlug}
                onChange={(e) => {
                  const next = e.target.value;
                  setSelectedGroupSlug(next);
                  setSelectedTpId("all");
                }}
                aria-label="Filter by topic"
                className="min-h-[38px] min-w-[125px] flex-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-xs font-medium text-[var(--text)]"
              >
                <option value="all">All 9 Topics ({library.totalSolvedCount})</option>
                {library.mainTopics.map((topic) => (
                  <option key={topic.groupSlug} value={topic.groupSlug}>
                    {topic.numberLabel}. {topic.name} ({topic.solvedCount})
                  </option>
                ))}
              </select>

              {activeGroup ? (
                <select
                  value={selectedTpId}
                  onChange={(e) => setSelectedTpId(e.target.value)}
                  aria-label="Filter by pattern"
                  className="min-h-[38px] min-w-[125px] flex-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-xs text-[var(--text)]"
                >
                  <option value="all">
                    All {activeGroup.name} ({activeGroup.solvedCount})
                  </option>
                  {activeGroup.patterns
                    .filter((pat) => showAllPatterns || pat.solvedCount > 0)
                    .map((pat) => (
                      <option key={pat.topicPatternId} value={pat.topicPatternId}>
                        {pat.patternName} ({pat.solvedCount}/{pat.totalCount})
                      </option>
                    ))}
                </select>
              ) : null}

              <button
                type="button"
                onClick={() => setMobileTopicsOpen((v) => !v)}
                aria-expanded={mobileTopicsOpen}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-xs font-medium text-[var(--text)]"
              >
                <Layers className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Topics</span>
                {mobileTopicsOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            {mobileTopicsOpen ? (
              <div className="surface-panel solved-scroll-region max-h-[36dvh] space-y-2 overflow-y-auto overscroll-y-contain rounded-[10px] p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text)]">
                    9 Main Topics Progress
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedGroupSlug("all");
                      setSelectedTpId("all");
                      setMobileTopicsOpen(false);
                    }}
                    className="text-xs font-medium text-[var(--accent)] underline"
                  >
                    View all ({library.totalSolvedCount})
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {library.mainTopics.map((topic) => {
                    const isSelected = selectedGroupSlug === topic.groupSlug;
                    return (
                      <button
                        key={topic.groupSlug}
                        type="button"
                        onClick={() => {
                          setSelectedGroupSlug(topic.groupSlug);
                          setSelectedTpId("all");
                          setMobileTopicsOpen(false);
                        }}
                        className={`w-full rounded-[8px] border px-2.5 py-2 text-left transition-colors ${
                          isSelected
                            ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                            : "border-[var(--border)] bg-[var(--surface-2)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-[var(--text)]">
                            {topic.numberLabel}. {topic.name}
                          </span>
                          <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--accent)]">
                            {topic.solvedCount}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                          <span>
                            {topic.solvedPatternsCount}/{topic.totalPatternsCount} patterns
                          </span>
                          <span>{topic.progressPercent}%</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden lg:grid lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] lg:gap-4">
            {/* AREA B — Desktop Left Topic & Pattern Navigation (independently scrollable only when needed) */}
            <aside className="hidden lg:col-span-4 lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:gap-3 lg:overflow-hidden">
              {/* 9 Topics Card */}
              <div className="surface-panel flex min-h-0 flex-1 flex-col overflow-hidden rounded-[12px] p-3.5">
                <div className="mb-2 flex shrink-0 items-center justify-between">
                  <h2 className="text-sm font-semibold text-[var(--text)]">
                    Topics (9 Main Areas)
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedGroupSlug("all");
                      setSelectedTpId("all");
                    }}
                    className={`text-xs font-medium ${
                      selectedGroupSlug === "all"
                        ? "text-[var(--accent)] underline"
                        : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                    }`}
                  >
                    View all ({library.totalSolvedCount})
                  </button>
                </div>

                <ul className="solved-scroll-region min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-y-contain pr-1">
                  {library.mainTopics.map((topic) => {
                    const isSelected = selectedGroupSlug === topic.groupSlug;
                    return (
                      <li key={topic.groupSlug}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedGroupSlug(topic.groupSlug);
                            setSelectedTpId("all");
                          }}
                          className={`w-full rounded-[8px] border px-3 py-2 text-left transition-colors ${
                            isSelected
                              ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                              : "border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--text-secondary)]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-semibold text-[var(--text)]">
                              {topic.numberLabel}. {topic.name}
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] ${
                                topic.solvedCount > 0
                                  ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                                  : "bg-[var(--surface)] text-[var(--text-secondary)]"
                              }`}
                            >
                              {topic.solvedCount}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                            <span>
                              {topic.solvedPatternsCount}/{topic.totalPatternsCount} patterns
                            </span>
                            <span>{topic.progressPercent}%</span>
                          </div>
                          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[var(--surface)]">
                            <div
                              className="h-full rounded-full bg-[var(--accent)]"
                              style={{ width: `${Math.min(100, topic.progressPercent)}%` }}
                            />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Patterns inside Selected Topic */}
              {activeGroup ? (
                <div className="surface-panel flex max-h-[42%] min-h-0 shrink-0 flex-col overflow-hidden rounded-[12px] p-3.5">
                  <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-semibold text-[var(--text)]">
                        {activeGroup.name} Patterns
                      </h2>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        {activeGroup.solvedPatternsCount} with solved problems
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAllPatterns((prev) => !prev)}
                      className="text-[11px] font-medium text-[var(--accent)] hover:underline"
                    >
                      {showAllPatterns ? "Solved only" : "Show all"}
                    </button>
                  </div>

                  {(() => {
                    const visiblePatterns = showAllPatterns
                      ? activeGroup.patterns
                      : activeGroup.patterns.filter((pat) => pat.solvedCount > 0);
                    if (visiblePatterns.length === 0) {
                      return (
                        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-xs text-[var(--text-secondary)]">
                          No solved questions in {activeGroup.name} yet. Solve a problem in{" "}
                          <Link
                            href={`/topics/${activeGroup.groupSlug === "algorithms-advanced" ? "searching-and-binary-search" : activeGroup.groupSlug}`}
                            className="font-medium text-[var(--accent)] underline"
                          >
                            {activeGroup.name}
                          </Link>{" "}
                          and it will appear here.
                        </div>
                      );
                    }
                    return (
                      <ul className="solved-scroll-region min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-y-contain pr-1">
                        <li>
                          <button
                            type="button"
                            onClick={() => setSelectedTpId("all")}
                            className={`flex w-full items-center justify-between rounded-[8px] border px-3 py-2 text-xs transition-colors ${
                              selectedTpId === "all"
                                ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--text)]"
                                : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                            }`}
                          >
                            <span>All {activeGroup.name} Solved</span>
                            <span className="font-mono">{activeGroup.solvedCount}</span>
                          </button>
                        </li>
                        {visiblePatterns.map((pat) => {
                          const isPatSelected = selectedTpId === pat.topicPatternId;
                          return (
                            <li key={pat.topicPatternId}>
                              <button
                                type="button"
                                onClick={() => setSelectedTpId(pat.topicPatternId)}
                                className={`w-full rounded-[8px] border px-3 py-2 text-left transition-colors ${
                                  isPatSelected
                                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                                    : "border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--text-secondary)]"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className="text-xs font-medium text-[var(--text)]">
                                    {pat.patternName}
                                  </span>
                                  <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--accent)]">
                                    {pat.solvedCount}/{pat.totalCount}
                                  </span>
                                </div>
                                <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                                  <span>{pat.completionPercent}% pattern</span>
                                  {pat.latestSolvedAt ? (
                                    <span>
                                      {new Date(pat.latestSolvedAt).toLocaleDateString()}
                                    </span>
                                  ) : null}
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    );
                  })()}
                </div>
              ) : null}
            </aside>

            {/* AREA C — Right Question Workspace: Fixed Search/Filters + Independently Scrollable List */}
            <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5 overflow-hidden lg:col-span-8 lg:h-full">
              {/* Fixed Search + Sort + Filter Controls */}
              <div className="surface-panel shrink-0 space-y-2.5 rounded-[12px] p-3 sm:p-3.5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search solved by title, #ID, platform, pattern, or notes..."
                      className="min-h-[40px] w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] pl-9 pr-8 text-xs text-[var(--text)] placeholder:text-[var(--text-secondary)] sm:text-sm"
                    />
                    {query ? (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label="Clear search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text)]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SolvedSortMode)}
                      aria-label="Sort solved questions"
                      className="min-h-[40px] flex-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-xs text-[var(--text)] sm:flex-none"
                    >
                      <option value="recent">Recently solved</option>
                      <option value="oldest">Oldest solved</option>
                      <option value="alpha">Alphabetical</option>
                      <option value="difficulty">Difficulty</option>
                      <option value="platform">Platform</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setShowMobileFilters((v) => !v)}
                      aria-expanded={showMobileFilters}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs font-medium text-[var(--text)] lg:hidden"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      <span>Filters</span>
                    </button>
                  </div>
                </div>

                {/* Desktop & Expandable Filters */}
                <div
                  className={`${
                    showMobileFilters ? "flex" : "hidden lg:flex"
                  } max-lg:max-h-[28dvh] max-lg:overflow-y-auto flex-wrap items-center gap-2 border-t border-[var(--border)] pt-2 text-xs`}
                >
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)]">
                    <Filter className="h-3 w-3" />
                    Filters:
                  </span>

                  <select
                    value={platformFilter}
                    onChange={(e) => setPlatformFilter(e.target.value as "all" | Platform)}
                    aria-label="Filter by platform"
                    className="rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs text-[var(--text)]"
                  >
                    <option value="all">All Platforms</option>
                    <option value="leetcode">LeetCode</option>
                    <option value="geeksforgeeks">GeeksforGeeks</option>
                    <option value="codeforces">Codeforces</option>
                  </select>

                  <select
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value as "all" | Difficulty)}
                    aria-label="Filter by difficulty"
                    className="rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs text-[var(--text)]"
                  >
                    <option value="all">All Difficulties</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>

                  {library.availableCompanies.length > 0 ? (
                    <select
                      value={companyFilter}
                      onChange={(e) => setCompanyFilter(e.target.value)}
                      aria-label="Filter by company"
                      className="max-w-[180px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs text-[var(--text)]"
                    >
                      <option value="all">All Companies</option>
                      {library.availableCompanies.map((c) => (
                        <option key={c.companyId} value={c.companyId}>
                          {c.companyName}
                        </option>
                      ))}
                    </select>
                  ) : null}

                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs text-[var(--text)]">
                    <input
                      type="checkbox"
                      checked={onlyWithNotes}
                      onChange={(e) => setOnlyWithNotes(e.target.checked)}
                      className="accent-[var(--accent)]"
                    />
                    <span>Has notes / solution</span>
                  </label>

                  {hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="ml-auto text-xs font-medium text-[var(--accent-secondary)] hover:underline"
                    >
                      Clear filters
                    </button>
                  ) : null}
                </div>

                {/* Active Scope Banner */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>
                      Scope:{" "}
                      <strong className="text-[var(--text)]">
                        {activeGroup ? activeGroup.name : "All 9 Topics"}
                      </strong>
                      {activePattern ? (
                        <>
                          {" → "}
                          <strong className="text-[var(--accent)]">
                            {activePattern.patternName}
                          </strong>
                        </>
                      ) : null}
                    </span>
                  </div>
                  <span className="font-mono text-[11px]">
                    Showing {filteredItems.length} solved problem
                    {filteredItems.length === 1 ? "" : "s"}
                  </span>
                </div>
              </div>

              {/* Dedicated Independently Scrollable Results Container */}
              <div
                ref={scrollListRef}
                role="region"
                aria-label="Solved questions list"
                tabIndex={0}
                className="solved-scroll-region min-h-0 flex-1 overflow-y-auto overscroll-y-contain pr-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:rounded-[10px]"
              >
                {filteredItems.length === 0 ? (
                  <div className="surface-panel rounded-[12px] p-6 text-center sm:p-10">
                    <p className="font-serif text-lg text-[var(--text)]">
                      {activePattern
                        ? "No solved questions in this pattern yet"
                        : activeGroup
                          ? `No solved questions in ${activeGroup.name} matching your criteria`
                          : "No matching solved questions"}
                    </p>
                    <p className="mx-auto mt-1.5 max-w-md text-xs text-[var(--text-secondary)]">
                      {activePattern
                        ? "No solved questions in this pattern yet. Solve a problem from this pattern and it will appear here."
                        : hasActiveFilters
                          ? "Try clearing your search query or adjusting the platform, difficulty, or company filters."
                          : "Solve a problem in this topic to build your personal knowledge archive."}
                    </p>
                    {hasActiveFilters ? (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="btn-3d btn-3d-secondary mt-4 px-4 py-2 text-xs"
                      >
                        Reset Search &amp; Filters
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <div className="space-y-2.5 pb-1">
                    {paginatedItems.map((item) => {
                      const { question, progress, patternNames, companies, hasNotes, hasSolutionContent } = item;
                      const solvedStr = progress.solvedAt
                        ? new Date(progress.solvedAt).toLocaleDateString()
                        : new Date(progress.updatedAt).toLocaleDateString();

                      return (
                        <article
                          key={question.id}
                          className="surface-panel rounded-[10px] p-3.5 transition-colors hover:border-[var(--accent)]/60 sm:p-4"
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {typeof question.questionNumber === "number" ? (
                                  <span className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
                                    #{question.questionNumber}
                                  </span>
                                ) : null}
                                <button
                                  type="button"
                                  onClick={() => setSelectedQuestionId(question.id)}
                                  className="text-left font-serif text-base font-medium leading-snug text-[var(--text)] hover:text-[var(--accent)] sm:text-lg"
                                >
                                  {question.title}
                                </button>
                                <a
                                  href={question.canonicalUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Open ${question.title} on ${question.platform}`}
                                  className="inline-flex text-[var(--text-secondary)] hover:text-[var(--accent)]"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                <PlatformBadge platform={question.platform} />
                                <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                                  #{question.platformProblemId}
                                </span>
                                <DifficultyBadge
                                  difficulty={question.difficulty}
                                  codeforcesRating={question.codeforcesRating}
                                />
                                <span className="text-[11px] text-[var(--text-secondary)]">
                                  · Solved {solvedStr}
                                </span>
                                {progress.revisionDueAt ? (
                                  <span className="inline-flex items-center gap-1 rounded bg-[var(--status-revision-bg)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--status-revision-fg)]">
                                    <CalendarClock className="h-3 w-3" />
                                    Rev {progress.revisionDueAt}
                                  </span>
                                ) : null}
                              </div>

                              {patternNames.length > 0 ? (
                                <div className="flex flex-wrap gap-1 pt-0.5">
                                  {patternNames.map((pn) => (
                                    <span
                                      key={pn}
                                      className="rounded bg-[var(--surface-2)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                                    >
                                      {pn}
                                    </span>
                                  ))}
                                </div>
                              ) : null}

                              {companies.length > 0 ? (
                                <div className="flex flex-wrap items-center gap-1">
                                  {companies.slice(0, 4).map((c) => (
                                    <span
                                      key={c.companyId}
                                      className="inline-flex items-center gap-1 rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
                                    >
                                      <CompanyLogo name={c.companyName} size="xs" />
                                      <span>{c.companyName}</span>
                                    </span>
                                  ))}
                                  {companies.length > 4 ? (
                                    <span className="text-[10px] text-[var(--text-secondary)]">
                                      +{companies.length - 4} more
                                    </span>
                                  ) : null}
                                </div>
                              ) : null}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5 sm:shrink-0 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] ${
                                    hasNotes
                                      ? "bg-[var(--status-solved-bg)] text-[var(--status-solved-fg)]"
                                      : "bg-[var(--surface-2)] text-[var(--text-secondary)]"
                                  }`}
                                >
                                  <FileText className="h-3 w-3" />
                                  {hasNotes ? "Notes saved" : "No notes"}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] ${
                                    hasSolutionContent
                                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                                      : "bg-[var(--surface-2)] text-[var(--text-secondary)]"
                                  }`}
                                >
                                  <Code2 className="h-3 w-3" />
                                  {hasSolutionContent ? "Solution" : "No code"}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => setSelectedQuestionId(question.id)}
                                className="btn-3d btn-3d-primary inline-flex min-h-[36px] items-center gap-1.5 px-3.5 py-1.5 text-xs"
                              >
                                <span>Open Personal View</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}

                    {/* Pagination */}
                    {totalPages > 1 ? (
                      <div className="flex items-center justify-between pt-2 text-xs text-[var(--text-secondary)]">
                        <span>
                          Page {safePage} of {totalPages}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => goToPage(Math.max(1, safePage - 1))}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1 disabled:opacity-40"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                            Prev
                          </button>
                          <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1 disabled:opacity-40"
                          >
                            Next
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
