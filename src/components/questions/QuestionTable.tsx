"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  ArrowRightLeft,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  FileText,
  Lock,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import type {
  Company,
  Difficulty,
  Platform,
  ProgressStatus,
  Question,
  UserQuestionProgress,
} from "@/domain/types";
import {
  buildScopedPatternList,
  filterAndRankQuestions,
  getTopicFilterOptions,
} from "@/lib/curriculum/enrichQuestions";
import { DifficultyBadge, PlatformBadge, StatusSelect } from "@/components/ui/Badges";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { CompanyMultiSelect } from "./CompanyMultiSelect";
import { formatExternalId, QuestionDetailModal } from "./QuestionDetailModal";

const DEFAULT_DESKTOP_PAGE_SIZE = 15;
const DEFAULT_MOBILE_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 15, 25, 50] as const;
const AUTOSAVE_DELAY_MS = 600;
const SEARCH_DEBOUNCE_MS = 220;
const MAX_INLINE_COMPANIES = 3;

function buildPageRange(currentPage: number, totalPages: number): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);
  if (left > 2) pages.push("ellipsis");
  for (let p = left; p <= right; p += 1) pages.push(p);
  if (right < totalPages - 1) pages.push("ellipsis");
  pages.push(totalPages);
  return pages;
}

type SortMode = "rank" | "number_asc" | "title_asc" | "difficulty_asc";
type PremiumFilter = "all" | "free" | "premium";

interface QuestionNotesEditorProps {
  question: Question;
  progress: UserQuestionProgress | undefined;
  compact?: boolean;
  canDelete: boolean;
  onSavePatch: (patch: {
    status?: ProgressStatus;
    personalNotes?: string;
    mistakes?: string;
    revisionDueAt?: string | null;
  }) => void;
  onDelete: () => void;
}

function QuestionNotesEditor({
  question,
  progress,
  compact = false,
  canDelete,
  onSavePatch,
  onDelete,
}: QuestionNotesEditorProps) {
  const { syncStatus, syncError, storageMode } = useDsa();
  const [notes, setNotes] = useState(progress?.personalNotes ?? "");
  const [mistakes, setMistakes] = useState(progress?.mistakes ?? "");
  const [revisionDueAt, setRevisionDueAt] = useState(progress?.revisionDueAt ?? "");
  const [localDirty, setLocalDirty] = useState(false);
  const [recentlySaved, setRecentlySaved] = useState(false);

  const debounceRef = useRef<number | null>(null);
  const dirtyRef = useRef(false);
  const latestRef = useRef({
    notes: progress?.personalNotes ?? "",
    mistakes: progress?.mistakes ?? "",
    revisionDueAt: progress?.revisionDueAt ?? "",
  });

  useEffect(() => {
    if (dirtyRef.current) return;
    const nextNotes = progress?.personalNotes ?? "";
    const nextMistakes = progress?.mistakes ?? "";
    const nextRev = progress?.revisionDueAt ?? "";
    setNotes(nextNotes);
    setMistakes(nextMistakes);
    setRevisionDueAt(nextRev);
    latestRef.current = {
      notes: nextNotes,
      mistakes: nextMistakes,
      revisionDueAt: nextRev,
    };
  }, [progress?.personalNotes, progress?.mistakes, progress?.revisionDueAt]);

  const clearDebounce = useCallback(() => {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
  }, []);

  const flushDraft = useCallback(() => {
    clearDebounce();
    if (!dirtyRef.current) return;
    dirtyRef.current = false;
    setLocalDirty(false);
    const current = latestRef.current;
    onSavePatch({
      personalNotes: current.notes,
      mistakes: current.mistakes,
      revisionDueAt: current.revisionDueAt || null,
    });
    setRecentlySaved(true);
  }, [clearDebounce, onSavePatch]);

  useEffect(() => {
    if (!recentlySaved) return;
    const timer = window.setTimeout(() => setRecentlySaved(false), 2500);
    return () => window.clearTimeout(timer);
  }, [recentlySaved]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") flushDraft();
    };
    const onBeforeUnload = () => flushDraft();
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("visibilitychange", onHide);
      flushDraft();
    };
  }, [flushDraft]);

  const scheduleAutosave = useCallback(
    (next: { notes: string; mistakes: string; revisionDueAt: string }) => {
      latestRef.current = next;
      dirtyRef.current = true;
      setLocalDirty(true);
      setRecentlySaved(false);
      clearDebounce();
      debounceRef.current = window.setTimeout(() => {
        flushDraft();
      }, AUTOSAVE_DELAY_MS);
    },
    [clearDebounce, flushDraft]
  );

  const handleRevisionChange = (nextDate: string) => {
    setRevisionDueAt(nextDate);
    latestRef.current = { ...latestRef.current, revisionDueAt: nextDate };
    clearDebounce();
    dirtyRef.current = false;
    setLocalDirty(false);
    onSavePatch({
      personalNotes: latestRef.current.notes,
      mistakes: latestRef.current.mistakes,
      revisionDueAt: nextDate || null,
    });
    setRecentlySaved(true);
  };

  const isFlaggedRevision = progress?.status === "needs_revision";

  const statusIndicator = syncError ? (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--status-revision-fg)]">
      <AlertTriangle className="h-3 w-3 shrink-0" />
      <span>Save error: {syncError}</span>
    </span>
  ) : localDirty ? (
    <span className="text-[11px] font-mono text-[var(--accent-secondary)]">
      Autosaving...
    </span>
  ) : syncStatus === "saving" ? (
    <span className="text-[11px] font-mono text-[var(--text-secondary)]">
      Saving to database...
    </span>
  ) : recentlySaved || syncStatus === "saved" ? (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)]">
      <Check className="h-3 w-3" />
      <span>{storageMode === "supabase_cloud" ? "Saved to database" : "Saved locally"}</span>
    </span>
  ) : (
    <span className="text-[11px] text-[var(--text-secondary)]">
      Autosaves as you type
    </span>
  );

  return (
    <div className="space-y-2.5">
      <div className={compact ? "space-y-2.5" : "grid gap-4 md:grid-cols-2"}>
        <div>
          <label
            htmlFor={`notes-${question.id}-${compact ? "m" : "d"}`}
            className="mb-1 block text-xs font-medium text-[var(--text)]"
          >
            Personal Notes
          </label>
          <textarea
            id={`notes-${question.id}-${compact ? "m" : "d"}`}
            rows={compact ? 2 : 3}
            value={notes}
            onChange={(e) => {
              const next = e.target.value;
              setNotes(next);
              scheduleAutosave({ ...latestRef.current, notes: next });
            }}
            onBlur={flushDraft}
            placeholder="Key invariant, edge cases, or complexity takeaway..."
            className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`mistakes-${question.id}-${compact ? "m" : "d"}`}
            className="mb-1 block text-xs font-medium text-[var(--text)]"
          >
            Mistake Log
          </label>
          <textarea
            id={`mistakes-${question.id}-${compact ? "m" : "d"}`}
            rows={compact ? 2 : 3}
            value={mistakes}
            onChange={(e) => {
              const next = e.target.value;
              setMistakes(next);
              scheduleAutosave({ ...latestRef.current, mistakes: next });
            }}
            onBlur={flushDraft}
            placeholder="What caused WA/TLE on earlier attempts?"
            className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border)] pt-2.5 text-xs text-[var(--text-secondary)]">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            Attempts:{" "}
            <strong className="font-mono text-[var(--text)]">{progress?.attempts ?? 0}</strong>
          </span>
          {progress?.solvedAt ? (
            <span>Solved: {new Date(progress.solvedAt).toLocaleDateString()}</span>
          ) : null}
          <label className="inline-flex items-center gap-1.5">
            <span>Revision date:</span>
            <input
              type="date"
              value={revisionDueAt}
              onChange={(e) => handleRevisionChange(e.target.value)}
              className="min-h-[34px] rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2 text-xs text-[var(--text)]"
            />
          </label>
          {revisionDueAt ? (
            <button
              type="button"
              onClick={() => handleRevisionChange("")}
              className="rounded px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
            >
              Clear date
            </button>
          ) : null}
          <button
            type="button"
            onClick={() =>
              onSavePatch({
                status: isFlaggedRevision ? "attempted" : "needs_revision",
              })
            }
            className={`inline-flex min-h-[32px] items-center gap-1 rounded-[6px] border px-2.5 text-[11px] font-medium transition-colors ${isFlaggedRevision
              ? "border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] text-[var(--status-revision-fg)]"
              : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)]"
              }`}
          >
            <RotateCcw className="h-3 w-3" />
            <span>{isFlaggedRevision ? "Flagged for Revision" : "Flag Needs Revision"}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {statusIndicator}
          <button
            type="button"
            onClick={() => {
              flushDraft();
              if (!dirtyRef.current) {
                onSavePatch({
                  personalNotes: latestRef.current.notes,
                  mistakes: latestRef.current.mistakes,
                  revisionDueAt: latestRef.current.revisionDueAt || null,
                });
                setRecentlySaved(true);
              }
            }}
            className="btn-3d btn-3d-primary min-h-[34px] px-3 py-1 text-xs"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>
          {canDelete ? (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-[6px] border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] px-2.5 text-xs font-medium text-[var(--status-revision-fg)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove Question</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

interface CompanyBadgesRowProps {
  question: Question;
  expanded: boolean;
  onToggleExpand: () => void;
  onSelectCompany?: (companyId: string) => void;
}

function CompanyBadgesRow({
  question,
  expanded,
  onToggleExpand,
  onSelectCompany,
}: CompanyBadgesRowProps) {
  if (!question.companies || question.companies.length === 0) return null;
  const visible = expanded
    ? question.companies
    : question.companies.slice(0, MAX_INLINE_COMPANIES);
  const hiddenCount = Math.max(0, question.companies.length - MAX_INLINE_COMPANIES);

  return (
    <div className="flex flex-wrap items-center gap-1">
      <Building2 className="mr-0.5 h-3 w-3 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
      {visible.map((c) => (
        <button
          key={c.companyId}
          type="button"
          onClick={() => onSelectCompany?.(c.companyId)}
          title={`${c.companyName} (${c.evidenceType}) — Click to filter`}
          className="inline-flex items-center gap-1.5 rounded border border-[var(--border)] bg-[var(--surface-2)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <CompanyLogo name={c.companyName} size="xs" />
          <span>{c.companyName}</span>
        </button>
      ))}
      {hiddenCount > 0 ? (
        <button
          type="button"
          onClick={onToggleExpand}
          className="rounded border border-dashed border-[var(--border)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--accent)] hover:border-[var(--accent)]"
        >
          {expanded ? "Show less" : `+${hiddenCount} more`}
        </button>
      ) : null}
    </div>
  );
}

interface QuestionTableProps {
  questions: Question[];
  showFilters?: boolean;
  enableServerSearch?: boolean;
  allowDeleteCustomOnly?: boolean;
  emptyMessage?: string;
}

interface ServerSearchState {
  items: Question[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function QuestionTable({
  questions,
  showFilters = true,
  enableServerSearch = false,
  allowDeleteCustomOnly = true,
  emptyMessage = "No questions match the current filters.",
}: QuestionTableProps) {
  const { snapshot, isGuest, openAuthPrompt, updateQuestionProgress, deleteQuestion } = useDsa();

  const [urlHydrated, setUrlHydrated] = useState(false);
  const [platformFilter, setPlatformFilter] = useState<"all" | Platform>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | Difficulty>("all");
  const [topicFilter, setTopicFilter] = useState<string>("all");
  const [patternFilter, setPatternFilter] = useState<string>("all");
  const [companyIds, setCompanyIds] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | ProgressStatus>("all");
  const [hasCompaniesOnly, setHasCompaniesOnly] = useState(false);
  const [verifiedCompaniesOnly, setVerifiedCompaniesOnly] = useState(false);
  const [hasRelatedOnly, setHasRelatedOnly] = useState(false);
  const [premiumFilter, setPremiumFilter] = useState<PremiumFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("number_asc");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [expandedCompanyIds, setExpandedCompanyIds] = useState<Record<string, boolean>>({});
  const [detailQuestionId, setDetailQuestionId] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [advancedFiltersOpen, setAdvancedFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_DESKTOP_PAGE_SIZE);

  const [serverResult, setServerResult] = useState<ServerSearchState | null>(null);
  const [serverLoading, setServerLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  // Hydrate initial filter & pageSize state cleanly
  useEffect(() => {
    if (typeof window === "undefined") {
      setUrlHydrated(true);
      return;
    }
    const isNarrowViewport = window.innerWidth < 768;
    if (!enableServerSearch) {
      setPageSize(isNarrowViewport ? DEFAULT_MOBILE_PAGE_SIZE : DEFAULT_DESKTOP_PAGE_SIZE);
      setUrlHydrated(true);
      return;
    }
    const sp = new URLSearchParams(window.location.search);
    const qParam = sp.get("q") ?? "";
    const platParam = sp.get("platform");
    const diffParam = sp.get("difficulty");
    const topicParam = sp.get("topic");
    const patParam = sp.get("pattern");
    const compParam = sp.get("companies");
    const statusParam = sp.get("status");
    const hasCompParam = sp.get("hasCompanies");
    const verCompParam = sp.get("verifiedCompaniesOnly");
    const hasRelParam = sp.get("hasRelated");
    const premParam = sp.get("premium");
    const sortParam = sp.get("sort");
    const pageParam = sp.get("page");
    const pageSizeParam = sp.get("pageSize");

    if (qParam) {
      setSearchQuery(qParam);
      setDebouncedQuery(qParam);
    }
    if (platParam === "leetcode" || platParam === "codeforces" || platParam === "geeksforgeeks") {
      setPlatformFilter(platParam);
    }
    if (
      diffParam === "beginner" ||
      diffParam === "easy" ||
      diffParam === "medium" ||
      diffParam === "hard"
    ) {
      setDifficultyFilter(diffParam);
    }
    if (topicParam) setTopicFilter(topicParam);
    if (patParam) setPatternFilter(patParam);
    if (compParam) {
      setCompanyIds(
        compParam
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      );
    }
    if (
      statusParam === "not_started" ||
      statusParam === "attempted" ||
      statusParam === "solved" ||
      statusParam === "needs_revision"
    ) {
      setStatusFilter(statusParam);
    }
    if (hasCompParam === "true") setHasCompaniesOnly(true);
    if (verCompParam === "true") setVerifiedCompaniesOnly(true);
    if (hasRelParam === "true") setHasRelatedOnly(true);
    if (premParam === "free" || premParam === "premium") setPremiumFilter(premParam);
    if (
      sortParam === "rank" ||
      sortParam === "number_asc" ||
      sortParam === "title_asc" ||
      sortParam === "difficulty_asc"
    ) {
      setSortMode(sortParam);
    } else if (qParam) {
      setSortMode("rank");
    }
    const parsedPage = Number.parseInt(pageParam ?? "1", 10);
    if (Number.isFinite(parsedPage) && parsedPage > 0) setPage(parsedPage);
    const parsedPageSize = Number.parseInt(pageSizeParam ?? "", 10);
    if (PAGE_SIZE_OPTIONS.includes(parsedPageSize as (typeof PAGE_SIZE_OPTIONS)[number])) {
      setPageSize(parsedPageSize);
    } else if (isNarrowViewport) {
      setPageSize(DEFAULT_MOBILE_PAGE_SIZE);
    }
    setUrlHydrated(true);
  }, [enableServerSearch]);

  // Debounce typed search query cleanly before hitting database endpoint
  useEffect(() => {
    const trimmed = searchQuery;
    if (trimmed === debouncedQuery) return;
    const timer = window.setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchQuery, debouncedQuery]);

  // Sync active filters to browser URL without reloading
  useEffect(() => {
    if (!enableServerSearch || !urlHydrated || typeof window === "undefined") return;
    const sp = new URLSearchParams();
    if (debouncedQuery.trim()) sp.set("q", debouncedQuery.trim());
    if (platformFilter !== "all") sp.set("platform", platformFilter);
    if (difficultyFilter !== "all") sp.set("difficulty", difficultyFilter);
    if (topicFilter !== "all") sp.set("topic", topicFilter);
    if (patternFilter !== "all") sp.set("pattern", patternFilter);
    if (companyIds.length > 0) sp.set("companies", companyIds.join(","));
    if (statusFilter !== "all") sp.set("status", statusFilter);
    if (hasCompaniesOnly) sp.set("hasCompanies", "true");
    if (verifiedCompaniesOnly) sp.set("verifiedCompaniesOnly", "true");
    if (hasRelatedOnly) sp.set("hasRelated", "true");
    if (premiumFilter !== "all") sp.set("premium", premiumFilter);
    if (sortMode !== "number_asc") sp.set("sort", sortMode);
    if (page > 1) sp.set("page", String(page));
    if (pageSize !== DEFAULT_DESKTOP_PAGE_SIZE) sp.set("pageSize", String(pageSize));

    const qs = sp.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [
    enableServerSearch,
    urlHydrated,
    debouncedQuery,
    platformFilter,
    difficultyFilter,
    topicFilter,
    patternFilter,
    companyIds,
    statusFilter,
    hasCompaniesOnly,
    verifiedCompaniesOnly,
    hasRelatedOnly,
    premiumFilter,
    sortMode,
    page,
    pageSize,
  ]);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileFiltersOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileFiltersOpen]);

  // Topic & dynamically scoped Pattern options
  const topicOptions = useMemo(() => getTopicFilterOptions(snapshot.topics), [snapshot.topics]);
  const scopedPatterns = useMemo(
    () =>
      buildScopedPatternList({
        topicSlug: topicFilter,
        topics: snapshot.topics,
        patterns: snapshot.patterns,
        topicPatterns: snapshot.topicPatterns,
      }),
    [topicFilter, snapshot.topics, snapshot.patterns, snapshot.topicPatterns]
  );

  const companyDirectory: Company[] = useMemo(() => {
    if (snapshot.companies && snapshot.companies.length > 0) {
      return snapshot.companies;
    }
    const map = new Map<string, Company>();
    for (const q of questions) {
      for (const c of q.companies ?? []) {
        if (!map.has(c.companyId)) {
          map.set(c.companyId, {
            id: c.companyId,
            slug: c.companyName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            name: c.companyName,
          });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [snapshot.companies, questions]);

  const companyById = useMemo(
    () => new Map(companyDirectory.map((c) => [c.id, c])),
    [companyDirectory]
  );

  // Execute live server-side search & filtering on /questions
  useEffect(() => {
    if (!enableServerSearch || !urlHydrated) return;

    const controller = new AbortController();
    const sp = new URLSearchParams();
    if (debouncedQuery.trim()) sp.set("q", debouncedQuery.trim());
    sp.set("platform", platformFilter);
    sp.set("difficulty", difficultyFilter);
    sp.set("topic", topicFilter);
    sp.set("pattern", patternFilter);
    if (companyIds.length > 0) sp.set("companies", companyIds.join(","));
    sp.set("status", statusFilter);
    if (hasCompaniesOnly) sp.set("hasCompanies", "true");
    if (verifiedCompaniesOnly) sp.set("verifiedCompaniesOnly", "true");
    if (hasRelatedOnly) sp.set("hasRelated", "true");
    sp.set("premium", premiumFilter);
    sp.set("sort", debouncedQuery.trim() && sortMode === "number_asc" ? "rank" : sortMode);
    sp.set("page", String(page));
    sp.set("pageSize", String(pageSize));

    setServerLoading(true);
    setServerError(null);

    fetch(`/api/questions/search?${sp.toString()}`, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(body?.error || `Request failed with status ${res.status}`);
        }
        setServerResult({
          items: Array.isArray(body.items) ? body.items : [],
          totalCount: Number(body.totalCount ?? 0),
          page: Number(body.page ?? 1),
          pageSize: Number(body.pageSize ?? pageSize),
          totalPages: Math.max(1, Number(body.totalPages ?? 1)),
        });
        setServerLoading(false);
      })
      .catch((err) => {
        if ((err as { name?: string })?.name === "AbortError") return;
        setServerError(
          err instanceof Error ? err.message : "Failed to query the question bank."
        );
        setServerLoading(false);
      });

    return () => controller.abort();
  }, [
    enableServerSearch,
    urlHydrated,
    debouncedQuery,
    platformFilter,
    difficultyFilter,
    topicFilter,
    patternFilter,
    companyIds,
    statusFilter,
    hasCompaniesOnly,
    verifiedCompaniesOnly,
    hasRelatedOnly,
    premiumFilter,
    sortMode,
    page,
    pageSize,
    retryToken,
  ]);

  // Client-side ranked filtering (used for topic/pattern sub-tables & initial SSR shell before serverResult arrives)
  const localFiltered = useMemo(() => {
    return filterAndRankQuestions({
      questions,
      topics: snapshot.topics,
      patterns: snapshot.patterns,
      topicPatterns: snapshot.topicPatterns,
      assignments: snapshot.assignments,
      companies: companyDirectory,
      progressByQuestionId: snapshot.progressByQuestionId,
      isGuest,
      filters: {
        query: searchQuery,
        platform: platformFilter,
        difficulty: difficultyFilter,
        topicSlug: topicFilter,
        patternId: patternFilter,
        companyIds,
        status: statusFilter,
        hasCompanies: hasCompaniesOnly,
        verifiedCompaniesOnly,
        hasRelated: hasRelatedOnly,
        premiumFilter,
        sort: searchQuery.trim() && sortMode === "number_asc" ? "rank" : sortMode,
        page,
        pageSize,
      },
    });
  }, [
    questions,
    snapshot.topics,
    snapshot.patterns,
    snapshot.topicPatterns,
    snapshot.assignments,
    snapshot.progressByQuestionId,
    companyDirectory,
    isGuest,
    searchQuery,
    platformFilter,
    difficultyFilter,
    topicFilter,
    patternFilter,
    companyIds,
    statusFilter,
    hasCompaniesOnly,
    verifiedCompaniesOnly,
    hasRelatedOnly,
    premiumFilter,
    sortMode,
    page,
    pageSize,
  ]);

  const activeResult =
    enableServerSearch && serverResult !== null ? serverResult : localFiltered;
  const pagedQuestions = activeResult.items;
  const totalCount = activeResult.totalCount;
  const totalPages = activeResult.totalPages;
  const safePage = activeResult.page;
  const startIndex = (safePage - 1) * activeResult.pageSize;

  const activeFilterCount =
    (platformFilter !== "all" ? 1 : 0) +
    (difficultyFilter !== "all" ? 1 : 0) +
    (topicFilter !== "all" ? 1 : 0) +
    (patternFilter !== "all" ? 1 : 0) +
    (companyIds.length > 0 ? 1 : 0) +
    (statusFilter !== "all" ? 1 : 0) +
    (hasCompaniesOnly ? 1 : 0) +
    (verifiedCompaniesOnly ? 1 : 0) +
    (hasRelatedOnly ? 1 : 0) +
    (premiumFilter !== "all" ? 1 : 0);

  const clearAllFilters = () => {
    setPlatformFilter("all");
    setDifficultyFilter("all");
    setTopicFilter("all");
    setPatternFilter("all");
    setCompanyIds([]);
    setStatusFilter("all");
    setHasCompaniesOnly(false);
    setVerifiedCompaniesOnly(false);
    setHasRelatedOnly(false);
    setPremiumFilter("all");
    setSortMode("number_asc");
    setSearchQuery("");
    setDebouncedQuery("");
    setPage(1);
  };

  const handleTopicChange = (nextTopic: string) => {
    setTopicFilter(nextTopic);
    const nextScoped = buildScopedPatternList({
      topicSlug: nextTopic,
      topics: snapshot.topics,
      patterns: snapshot.patterns,
      topicPatterns: snapshot.topicPatterns,
    });
    if (patternFilter !== "all" && !nextScoped.some((p) => p.id === patternFilter)) {
      setPatternFilter("all");
    }
    setPage(1);
  };

  const handleQuickCompanyToggle = (companyId: string) => {
    setCompanyIds((prev) =>
      prev.includes(companyId) ? prev.filter((id) => id !== companyId) : [...prev, companyId]
    );
    setPage(1);
  };

  const selectedTopicLabel =
    topicFilter === "all"
      ? null
      : (topicOptions.find((t) => t.value === topicFilter)?.label.trim() ?? topicFilter);

  const selectedPatternName =
    patternFilter === "all"
      ? null
      : (snapshot.patterns.find((p) => p.id === patternFilter)?.name ?? "Pattern");

  const getPatternLabels = useCallback(
    (questionId: string) => {
      const assigns = snapshot.assignments.filter((a) => a.questionId === questionId);
      return assigns.map((a) => {
        const tp = snapshot.topicPatterns.find((item) => item.id === a.topicPatternId);
        const topic = tp ? snapshot.topics.find((t) => t.id === tp.topicId) : undefined;
        const pattern = tp ? snapshot.patterns.find((p) => p.id === tp.patternId) : undefined;
        return {
          id: a.topicPatternId,
          isPrimary: a.isPrimary,
          label: topic && pattern ? `${topic.name} · ${pattern.name}` : "Unassigned",
        };
      });
    },
    [snapshot.assignments, snapshot.topicPatterns, snapshot.topics, snapshot.patterns]
  );

  const detailQuestion = useMemo(() => {
    if (!detailQuestionId) return null;
    return (
      pagedQuestions.find((q) => q.id === detailQuestionId) ??
      questions.find((q) => q.id === detailQuestionId) ??
      null
    );
  }, [detailQuestionId, pagedQuestions, questions]);

  return (
    <div className="space-y-3 sm:space-y-4">
      {showFilters ? (
        <>
          {/* Mobile Search + Filter Sheet Trigger */}
          <div className="space-y-2 md:hidden">
            <div className="flex items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                  type="search"
                  aria-label="Search questions, problem IDs, patterns or companies"
                  value={searchQuery}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSearchQuery(next);
                    if (next.trim() && sortMode === "number_asc") setSortMode("rank");
                    setPage(1);
                  }}
                  placeholder="Search title, #ID, 4A, pattern, company..."
                  className="min-h-[44px] w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface)] pl-9 pr-8 text-sm text-[var(--text)] placeholder-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setDebouncedQuery("");
                      setPage(1);
                    }}
                    aria-label="Clear search query"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-[var(--text-secondary)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[8px] border px-3 text-xs font-semibold transition-colors ${
                  activeFilterCount > 0
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
              </button>
            </div>
          </div>

          {/* Desktop Prominent Search + Multi-Faceted Filter Bar */}
          <div className="surface-panel hidden space-y-2.5 rounded-[10px] p-3.5 md:block">
            <div className="flex items-center gap-2.5">
              <div className="relative min-w-[260px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                  type="search"
                  aria-label="Search questions, problem IDs, patterns or companies"
                  value={searchQuery}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSearchQuery(next);
                    if (next.trim() && sortMode === "number_asc") setSortMode("rank");
                    setPage(1);
                  }}
                  placeholder="Search questions, problem IDs, patterns or companies..."
                  className="min-h-[40px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] pl-9 pr-8 text-sm text-[var(--text)] placeholder-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setDebouncedQuery("");
                      setPage(1);
                    }}
                    aria-label="Clear search query"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-secondary)] hover:text-[var(--text)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span className="font-mono font-medium text-[var(--text)]">
                  {totalCount} match{totalCount === 1 ? "" : "es"}
                </span>
                {serverLoading ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" />
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by platform"
                value={platformFilter}
                onChange={(e) => {
                  setPlatformFilter(e.target.value as "all" | Platform);
                  setPage(1);
                }}
                className="min-h-[34px] w-auto rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--text)]"
              >
                <option value="all">All Platforms</option>
                <option value="leetcode">LeetCode</option>
                <option value="codeforces">Codeforces</option>
                <option value="geeksforgeeks">GeeksforGeeks</option>
              </select>

              <select
                aria-label="Filter by difficulty"
                value={difficultyFilter}
                onChange={(e) => {
                  setDifficultyFilter(e.target.value as "all" | Difficulty);
                  setPage(1);
                }}
                className="min-h-[34px] w-auto rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--text)]"
              >
                <option value="all">All Difficulties</option>
                <option value="beginner">Beginner</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>

              <select
                aria-label="Filter by topic"
                value={topicFilter}
                onChange={(e) => handleTopicChange(e.target.value)}
                className="min-h-[34px] w-auto max-w-[230px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--text)]"
              >
                <option value="all">All Topics</option>
                {topicOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by pattern"
                value={patternFilter}
                onChange={(e) => {
                  setPatternFilter(e.target.value);
                  setPage(1);
                }}
                className="min-h-[34px] w-auto max-w-[230px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--text)]"
              >
                <option value="all">
                  {topicFilter === "all" ? "All Patterns" : `Scoped Patterns (${scopedPatterns.length})`}
                </option>
                {scopedPatterns.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <CompanyMultiSelect
                companies={companyDirectory}
                selectedIds={companyIds}
                onChange={(next) => {
                  setCompanyIds(next);
                  setPage(1);
                }}
              />

              <select
                aria-label="Filter by completion status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as "all" | ProgressStatus);
                  setPage(1);
                }}
                className="min-h-[34px] w-auto rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--text)]"
              >
                <option value="all">All Statuses</option>
                <option value="not_started">Not Started</option>
                <option value="attempted">Attempted</option>
                <option value="solved">Solved</option>
                <option value="needs_revision">Needs Revision</option>
              </select>

              <button
                type="button"
                onClick={() => setAdvancedFiltersOpen((p) => !p)}
                aria-expanded={advancedFiltersOpen}
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-[6px] border px-2.5 text-xs font-medium ${
                  hasCompaniesOnly ||
                  verifiedCompaniesOnly ||
                  hasRelatedOnly ||
                  premiumFilter !== "all" ||
                  sortMode !== "number_asc"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                }`}
              >
                <SlidersHorizontal className="h-3 w-3" />
                <span>More</span>
              </button>

              {activeFilterCount > 0 || searchQuery.trim() ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-[6px] px-2.5 py-1 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                >
                  Clear all
                </button>
              ) : null}
            </div>

            {advancedFiltersOpen ? (
              <div className="flex flex-wrap items-center gap-4 border-t border-[var(--border)] pt-2.5 text-xs text-[var(--text)]">
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={hasCompaniesOnly}
                    onChange={(e) => {
                      setHasCompaniesOnly(e.target.checked);
                      setPage(1);
                    }}
                    className="rounded border-[var(--border)] accent-[var(--accent)]"
                  />
                  <span>Has company tags</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={verifiedCompaniesOnly}
                    onChange={(e) => {
                      setVerifiedCompaniesOnly(e.target.checked);
                      setPage(1);
                    }}
                    className="rounded border-[var(--border)] accent-[var(--accent)]"
                  />
                  <span>Verified companies only</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={hasRelatedOnly}
                    onChange={(e) => {
                      setHasRelatedOnly(e.target.checked);
                      setPage(1);
                    }}
                    className="rounded border-[var(--border)] accent-[var(--accent)]"
                  />
                  <span>Has cross-platform alternatives</span>
                </label>

                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--text-secondary)]">Access:</span>
                  <select
                    aria-label="Filter by free or premium access"
                    value={premiumFilter}
                    onChange={(e) => {
                      setPremiumFilter(e.target.value as PremiumFilter);
                      setPage(1);
                    }}
                    className="rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1 text-xs text-[var(--text)]"
                  >
                    <option value="all">All Access</option>
                    <option value="free">Free Only</option>
                    <option value="premium">LC Premium Only</option>
                  </select>
                </label>

                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--text-secondary)]">Sort:</span>
                  <select
                    aria-label="Sort results"
                    value={sortMode}
                    onChange={(e) => {
                      setSortMode(e.target.value as SortMode);
                      setPage(1);
                    }}
                    className="rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1 text-xs text-[var(--text)]"
                  >
                    <option value="rank">Best Match</option>
                    <option value="number_asc">GrabDSA #</option>
                    <option value="title_asc">Title (A–Z)</option>
                    <option value="difficulty_asc">Difficulty</option>
                  </select>
                </label>
              </div>
            ) : null}
          </div>

          {/* Active Selected Filter Chips (Desktop & Mobile) */}
          {activeFilterCount > 0 || searchQuery.trim() ? (
            <div
              className={`flex-wrap items-center gap-1.5 ${
                activeFilterCount > 0 ? "flex" : "flex md:hidden"
              }`}
            >
              <span className="mr-1 font-mono text-[11px] text-[var(--text-secondary)] md:hidden">
                {totalCount} match{totalCount === 1 ? "" : "es"}
              </span>
              {platformFilter !== "all" ? (
                <button
                  type="button"
                  onClick={() => {
                    setPlatformFilter("all");
                    setPage(1);
                  }}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text)]"
                >
                  <span>Platform: {platformFilter}</span>
                  <X className="h-3 w-3 text-[var(--text-secondary)]" />
                </button>
              ) : null}
              {difficultyFilter !== "all" ? (
                <button
                  type="button"
                  onClick={() => {
                    setDifficultyFilter("all");
                    setPage(1);
                  }}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text)]"
                >
                  <span>Diff: {difficultyFilter}</span>
                  <X className="h-3 w-3 text-[var(--text-secondary)]" />
                </button>
              ) : null}
              {selectedTopicLabel ? (
                <button
                  type="button"
                  onClick={() => handleTopicChange("all")}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text)]"
                >
                  <span>Topic: {selectedTopicLabel}</span>
                  <X className="h-3 w-3 text-[var(--text-secondary)]" />
                </button>
              ) : null}
              {selectedPatternName ? (
                <button
                  type="button"
                  onClick={() => {
                    setPatternFilter("all");
                    setPage(1);
                  }}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text)]"
                >
                  <span>Pattern: {selectedPatternName}</span>
                  <X className="h-3 w-3 text-[var(--text-secondary)]" />
                </button>
              ) : null}
              {companyIds.map((cid) => (
                <button
                  key={cid}
                  type="button"
                  onClick={() => handleQuickCompanyToggle(cid)}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 text-[11px] font-medium text-[var(--accent)]"
                >
                  <span>{companyById.get(cid)?.name ?? "Company"}</span>
                  <X className="h-3 w-3" />
                </button>
              ))}
              {statusFilter !== "all" ? (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("all");
                    setPage(1);
                  }}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text)]"
                >
                  <span>Status: {statusFilter.replace("_", " ")}</span>
                  <X className="h-3 w-3 text-[var(--text-secondary)]" />
                </button>
              ) : null}
              {hasCompaniesOnly ? (
                <button
                  type="button"
                  onClick={() => {
                    setHasCompaniesOnly(false);
                    setPage(1);
                  }}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text)]"
                >
                  <span>Has Companies</span>
                  <X className="h-3 w-3 text-[var(--text-secondary)]" />
                </button>
              ) : null}
              {verifiedCompaniesOnly ? (
                <button
                  type="button"
                  onClick={() => {
                    setVerifiedCompaniesOnly(false);
                    setPage(1);
                  }}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text)]"
                >
                  <span>Verified Companies</span>
                  <X className="h-3 w-3 text-[var(--text-secondary)]" />
                </button>
              ) : null}
              {hasRelatedOnly ? (
                <button
                  type="button"
                  onClick={() => {
                    setHasRelatedOnly(false);
                    setPage(1);
                  }}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text)]"
                >
                  <span>Has Alternatives</span>
                  <X className="h-3 w-3 text-[var(--text-secondary)]" />
                </button>
              ) : null}
              {premiumFilter !== "all" ? (
                <button
                  type="button"
                  onClick={() => {
                    setPremiumFilter("all");
                    setPage(1);
                  }}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text)]"
                >
                  <span>{premiumFilter === "free" ? "Free Only" : "LC Premium"}</span>
                  <X className="h-3 w-3 text-[var(--text-secondary)]" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex min-h-[28px] items-center px-1.5 text-[11px] font-medium text-[var(--accent)]"
              >
                Clear all
              </button>
            </div>
          ) : null}

          {/* Mobile Filter Bottom Sheet */}
          {mobileFiltersOpen && typeof document !== "undefined"
            ? createPortal(
                <div
                  className="fixed inset-0 z-[70] flex items-end bg-black/50 backdrop-blur-[2px] md:hidden"
                  onClick={() => setMobileFiltersOpen(false)}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Filter questions"
                >
                  <div
                    className="w-full max-h-[88dvh] overflow-y-auto rounded-t-[16px] border-t border-[var(--border)] bg-[var(--surface)] p-4 pb-[calc(env(safe-area-inset-bottom)+16px)] shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
                  <div>
                    <h3 className="text-lg font-medium text-[var(--text)]">Filter Questions</h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {totalCount} matching problem{totalCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    aria-label="Close filter sheet"
                    className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                    <span>Platform</span>
                    <select
                      aria-label="Mobile filter by platform"
                      value={platformFilter}
                      onChange={(e) => {
                        setPlatformFilter(e.target.value as "all" | Platform);
                        setPage(1);
                      }}
                      className="min-h-[44px] w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm font-medium text-[var(--text)]"
                    >
                      <option value="all">All Platforms</option>
                      <option value="leetcode">LeetCode</option>
                      <option value="codeforces">Codeforces</option>
                      <option value="geeksforgeeks">GeeksforGeeks</option>
                    </select>
                  </label>

                  <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                    <span>Difficulty</span>
                    <select
                      aria-label="Mobile filter by difficulty"
                      value={difficultyFilter}
                      onChange={(e) => {
                        setDifficultyFilter(e.target.value as "all" | Difficulty);
                        setPage(1);
                      }}
                      className="min-h-[44px] w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm font-medium text-[var(--text)]"
                    >
                      <option value="all">All Difficulties</option>
                      <option value="beginner">Beginner</option>
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </label>

                  <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                    <span>Topic</span>
                    <select
                      aria-label="Mobile filter by topic"
                      value={topicFilter}
                      onChange={(e) => handleTopicChange(e.target.value)}
                      className="min-h-[44px] w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm font-medium text-[var(--text)]"
                    >
                      <option value="all">All Topics</option>
                      {topicOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                    <span>Pattern</span>
                    <select
                      aria-label="Mobile filter by pattern"
                      value={patternFilter}
                      onChange={(e) => {
                        setPatternFilter(e.target.value);
                        setPage(1);
                      }}
                      className="min-h-[44px] w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm font-medium text-[var(--text)]"
                    >
                      <option value="all">All Scoped Patterns</option>
                      {scopedPatterns.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    <span>Companies (Multi-Select)</span>
                    <CompanyMultiSelect
                      inline
                      companies={companyDirectory}
                      selectedIds={companyIds}
                      onChange={(next) => {
                        setCompanyIds(next);
                        setPage(1);
                      }}
                    />
                  </div>

                  <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
                    <span>Status</span>
                    <select
                      aria-label="Mobile filter by completion status"
                      value={statusFilter}
                      onChange={(e) => {
                        setStatusFilter(e.target.value as "all" | ProgressStatus);
                        setPage(1);
                      }}
                      className="min-h-[44px] w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm font-medium text-[var(--text)]"
                    >
                      <option value="all">All Statuses</option>
                      <option value="not_started">Not Started</option>
                      <option value="attempted">Attempted</option>
                      <option value="solved">Solved</option>
                      <option value="needs_revision">Needs Revision</option>
                    </select>
                  </label>

                  <div className="space-y-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)]/60 p-3 text-xs text-[var(--text)]">
                    <label className="flex min-h-[34px] items-center gap-2">
                      <input
                        type="checkbox"
                        checked={hasCompaniesOnly}
                        onChange={(e) => {
                          setHasCompaniesOnly(e.target.checked);
                          setPage(1);
                        }}
                        className="h-4 w-4 accent-[var(--accent)]"
                      />
                      <span>Has company tags</span>
                    </label>
                    <label className="flex min-h-[34px] items-center gap-2">
                      <input
                        type="checkbox"
                        checked={verifiedCompaniesOnly}
                        onChange={(e) => {
                          setVerifiedCompaniesOnly(e.target.checked);
                          setPage(1);
                        }}
                        className="h-4 w-4 accent-[var(--accent)]"
                      />
                      <span>Verified companies only</span>
                    </label>
                    <label className="flex min-h-[34px] items-center gap-2">
                      <input
                        type="checkbox"
                        checked={hasRelatedOnly}
                        onChange={(e) => {
                          setHasRelatedOnly(e.target.checked);
                          setPage(1);
                        }}
                        className="h-4 w-4 accent-[var(--accent)]"
                      />
                      <span>Has cross-platform / GFG alternatives</span>
                    </label>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[var(--border)] pt-4">
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-4 text-sm font-medium text-[var(--text)]"
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="btn-3d btn-3d-accent min-h-[44px] rounded-[8px] px-4 text-sm font-semibold"
                  >
                    Show {totalCount}
                  </button>
                </div>
              </div>
            </div>,
                document.body
              )
            : null}
        </>
      ) : null}

      {/* Never report zero results as a fallback for an actual query failure */}
      {serverError ? (
        <div
          role="alert"
          className="surface-panel rounded-[10px] border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] p-5 text-sm text-[var(--status-revision-fg)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Failed to load matching questions</p>
                <p className="mt-0.5 text-xs opacity-90">{serverError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRetryToken((t) => t + 1)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] border border-[var(--status-revision-border)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--text)]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      ) : pagedQuestions.length === 0 ? (
        <div className="surface-panel rounded-[10px] border-dashed p-6 text-center text-sm text-[var(--text-secondary)] sm:p-8">
          <p>{emptyMessage}</p>
          {activeFilterCount > 0 || searchQuery.trim() ? (
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-3 inline-flex min-h-[40px] items-center rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-xs font-semibold text-[var(--text)]"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      ) : (
        <>
          {/* Mobile Compact Card View */}
          <div className="space-y-2 md:hidden">
            {pagedQuestions.map((q) => {
              const prog = snapshot.progressByQuestionId[q.id];
              const status: ProgressStatus = prog?.status ?? "not_started";
              const patternLabels = getPatternLabels(q.id);
              const isExpanded = expandedId === q.id;
              const compExpanded = Boolean(expandedCompanyIds[q.id]);
              const hasNotes = Boolean(
                prog?.personalNotes?.trim() ||
                prog?.mistakes?.trim() ||
                prog?.revisionDueAt
              );
              const relatedCount = q.relatedQuestions?.length ?? 0;

              return (
                <div key={q.id} className="surface-panel rounded-[10px] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 pb-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      {q.questionNumber ? (
                        <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent)]">
                          GrabDSA #{q.questionNumber}
                        </span>
                      ) : null}
                      <span
                        title={q.platformProblemId}
                        className="max-w-[155px] truncate font-mono text-xs text-[var(--text-secondary)]"
                      >
                        {formatExternalId(q)}
                      </span>
                      {q.isPremium ? (
                        <span className="inline-flex items-center gap-0.5 rounded bg-[var(--status-revision-bg)] px-1.5 py-0.5 text-xs font-medium text-[var(--status-revision-fg)]">
                          <Lock className="h-3 w-3" />
                          <span>Locked</span>
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailQuestionId(q.id)}
                      className="text-left text-base font-semibold leading-snug text-[var(--text)] hover:text-[var(--accent)]"
                    >
                      {q.title}
                    </button>
                    <a
                      href={q.canonicalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${q.title} on ${q.platform}`}
                      className="mt-0.5 shrink-0 text-[var(--text-secondary)] hover:text-[var(--accent)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <PlatformBadge platform={q.platform} />
                    <DifficultyBadge
                      difficulty={q.difficulty}
                      codeforcesRating={q.codeforcesRating}
                    />
                    {patternLabels.slice(0, 2).map((p) => (
                      <span
                        key={p.id}
                        className="max-w-full truncate rounded bg-[var(--surface-2)] px-2 py-0.5 text-xs text-[var(--text)]"
                      >
                        {p.label}
                      </span>
                    ))}
                  </div>

                  {q.companies.length > 0 ? (
                    <div className="mt-2">
                      <CompanyBadgesRow
                        question={q}
                        expanded={compExpanded}
                        onToggleExpand={() =>
                          setExpandedCompanyIds((prev) => ({
                            ...prev,
                            [q.id]: !prev[q.id],
                          }))
                        }
                        onSelectCompany={showFilters ? handleQuickCompanyToggle : undefined}
                      />
                    </div>
                  ) : null}

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
                    <StatusSelect
                      value={status}
                      ariaLabel={`Status for ${q.title}`}
                      locked={isGuest}
                      onLockedClick={() => openAuthPrompt("mark problems as solved")}
                      onChange={(next) =>
                        updateQuestionProgress(q.id, {
                          status: next,
                          incrementAttempt: next === "attempted" || next === "solved",
                        })
                      }
                    />
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDetailQuestionId(q.id)}
                        className={`inline-flex min-h-[38px] items-center gap-1 rounded-[6px] border px-2.5 text-xs font-medium ${
                          q.isPremium && relatedCount > 0
                            ? "border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] text-[var(--status-solved-fg)]"
                            : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]"
                        }`}
                      >
                        <ArrowRightLeft className="h-3.5 w-3.5" />
                        <span>
                          {q.isPremium && relatedCount > 0
                            ? "Free Alt"
                            : relatedCount > 0
                              ? `Alts (${relatedCount})`
                              : "Details"}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          isGuest
                            ? openAuthPrompt("save personal notes and mistake logs")
                            : setExpandedId(isExpanded ? null : q.id)
                        }
                        className={`inline-flex min-h-[38px] items-center gap-1 rounded-[6px] border px-2.5 text-xs font-medium ${
                          hasNotes
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                            : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]"
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>Notes</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3 w-3" />
                        ) : (
                          <ChevronDown className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded ? (
                    <div className="mt-2.5 border-t border-[var(--border)] pt-2.5">
                      <QuestionNotesEditor
                        question={q}
                        progress={prog}
                        compact
                        canDelete={!allowDeleteCustomOnly || Boolean(q.isCustom)}
                        onSavePatch={(patch) => updateQuestionProgress(q.id, patch)}
                        onDelete={() => deleteQuestion(q.id)}
                      />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Desktop High-Scan Table */}
          <div className="surface-panel hidden overflow-hidden rounded-[10px] md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--text-secondary)]">
                    <th className="px-4 py-3">Problem</th>
                    <th className="px-4 py-3">Platform</th>
                    <th className="px-4 py-3">Difficulty</th>
                    <th className="px-4 py-3">Pattern & Companies</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {pagedQuestions.map((q) => {
                    const prog = snapshot.progressByQuestionId[q.id];
                    const status: ProgressStatus = prog?.status ?? "not_started";
                    const isExpanded = expandedId === q.id;
                    const compExpanded = Boolean(expandedCompanyIds[q.id]);
                    const patternLabels = getPatternLabels(q.id);
                    const relatedCount = q.relatedQuestions?.length ?? 0;

                    return (
                      <React.Fragment key={q.id}>
                        <tr className="transition-colors hover:bg-[var(--surface-2)]/50">
                          <td className="px-4 py-2.5 align-middle">
                            <div className="mb-1 flex flex-wrap items-center gap-1.5">
                              {q.questionNumber ? (
                                <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent)]">
                                  GrabDSA #{q.questionNumber}
                                </span>
                              ) : null}
                              <span
                                title={q.platformProblemId}
                                className="max-w-[190px] truncate font-mono text-xs text-[var(--text-secondary)]"
                              >
                                {formatExternalId(q)}
                              </span>
                              {q.isPremium ? (
                                <span className="inline-flex items-center gap-0.5 rounded bg-[var(--status-revision-bg)] px-1.5 py-0.5 text-xs font-medium text-[var(--status-revision-fg)]">
                                  <Lock className="h-3 w-3" />
                                  <span>LC Premium</span>
                                </span>
                              ) : null}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setDetailQuestionId(q.id)}
                                className="text-left font-medium text-[var(--text)] hover:text-[var(--accent)] hover:underline"
                              >
                                {q.title}
                              </button>
                              <a
                                href={q.canonicalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open ${q.title} on ${q.platform}`}
                                className="shrink-0 text-[var(--text-secondary)] hover:text-[var(--accent)]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </div>
                          </td>

                          <td className="px-4 py-2.5 align-middle">
                            <PlatformBadge platform={q.platform} />
                          </td>

                          <td className="px-4 py-2.5 align-middle">
                            <DifficultyBadge
                              difficulty={q.difficulty}
                              codeforcesRating={q.codeforcesRating}
                            />
                          </td>

                          <td className="max-w-[300px] px-4 py-2.5 align-middle">
                            <div className="space-y-1">
                              <div className="flex flex-wrap gap-1">
                                {patternLabels.slice(0, 2).map((p) => (
                                  <span
                                    key={p.id}
                                    className={`rounded-[4px] px-2 py-0.5 text-xs ${
                                      p.isPrimary
                                        ? "bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                                        : "bg-[var(--surface-2)] text-[var(--text-secondary)]"
                                    }`}
                                  >
                                    {p.label}
                                  </span>
                                ))}
                              </div>
                              <CompanyBadgesRow
                                question={q}
                                expanded={compExpanded}
                                onToggleExpand={() =>
                                  setExpandedCompanyIds((prev) => ({
                                    ...prev,
                                    [q.id]: !prev[q.id],
                                  }))
                                }
                                onSelectCompany={showFilters ? handleQuickCompanyToggle : undefined}
                              />
                            </div>
                          </td>

                          <td className="px-4 py-2.5 align-middle">
                            <StatusSelect
                              value={status}
                              ariaLabel={`Status for ${q.title}`}
                              locked={isGuest}
                              onLockedClick={() => openAuthPrompt("mark problems as solved")}
                              onChange={(next) =>
                                updateQuestionProgress(q.id, {
                                  status: next,
                                  incrementAttempt: next === "attempted" || next === "solved",
                                })
                              }
                            />
                          </td>

                          <td className="px-4 py-2.5 text-right align-middle">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setDetailQuestionId(q.id)}
                                title="View company evidence & cross-platform alternatives"
                                className={`inline-flex items-center gap-1 rounded-[6px] border px-2.5 py-1 text-xs font-medium ${
                                  q.isPremium && relatedCount > 0
                                    ? "border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] text-[var(--status-solved-fg)]"
                                    : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)]"
                                }`}
                              >
                                <ArrowRightLeft className="h-3.5 w-3.5" />
                                <span>
                                  {q.isPremium && relatedCount > 0
                                    ? "Free Alt"
                                    : relatedCount > 0
                                      ? `Alts (${relatedCount})`
                                      : "Details"}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  isGuest
                                    ? openAuthPrompt("save personal notes and mistake logs")
                                    : setExpandedId(isExpanded ? null : q.id)
                                }
                                className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
                              >
                                <FileText className="h-3.5 w-3.5" />
                                <span>
                                  {prog?.personalNotes || prog?.mistakes || prog?.revisionDueAt
                                    ? "Edit"
                                    : "Notes"}
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="h-3 w-3" />
                                ) : (
                                  <ChevronDown className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>

                        {isExpanded ? (
                          <tr className="bg-[var(--surface-2)]/40">
                            <td colSpan={6} className="px-4 py-4">
                              <QuestionNotesEditor
                                question={q}
                                progress={prog}
                                canDelete={!allowDeleteCustomOnly || Boolean(q.isCustom)}
                                onSavePatch={(patch) => updateQuestionProgress(q.id, patch)}
                                onDelete={() => deleteQuestion(q.id)}
                              />
                            </td>
                          </tr>
                        ) : null}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {totalCount > 0 ? (
            <div className="flex flex-col gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs text-[var(--text-secondary)] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono">
                  Showing {startIndex + 1}–{Math.min(startIndex + activeResult.pageSize, totalCount)} of{" "}
                  {totalCount} questions
                </span>
                <label className="inline-flex items-center gap-1.5">
                  <span>Show:</span>
                  <select
                    aria-label="Questions per page"
                    value={pageSize}
                    onChange={(e) => {
                      const nextSize = Number(e.target.value);
                      setPageSize(nextSize);
                      setPage(1);
                    }}
                    className="min-h-[32px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1 font-mono text-xs text-[var(--text)]"
                  >
                    {PAGE_SIZE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt} per page
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {totalPages > 1 ? (
                <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage(Math.max(1, safePage - 1))}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 font-medium text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Previous</span>
                  </button>

                  {buildPageRange(safePage, totalPages).map((item, idx) =>
                    item === "ellipsis" ? (
                      <span key={`e-${idx}`} className="px-1 font-mono">
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setPage(item)}
                        aria-current={item === safePage ? "page" : undefined}
                        className={`min-h-[36px] min-w-[36px] rounded-[6px] border px-2 font-mono text-xs font-medium transition-colors ${
                          item === safePage
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                            : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)]"
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage(Math.min(totalPages, safePage + 1))}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 font-medium text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </nav>
              ) : null}
            </div>
          ) : null}
        </>
      )}

      <QuestionDetailModal
        question={detailQuestion}
        patternLabels={detailQuestion ? getPatternLabels(detailQuestion.id) : []}
        onClose={() => setDetailQuestionId(null)}
      />
    </div>
  );
}
