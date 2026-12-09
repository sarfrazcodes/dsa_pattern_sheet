"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  FileText,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import type {
  Difficulty,
  Platform,
  ProgressStatus,
  Question,
  UserQuestionProgress,
} from "@/domain/types";
import { DifficultyBadge, PlatformBadge, StatusSelect } from "@/components/ui/Badges";

const PAGE_SIZE = 30;
const AUTOSAVE_DELAY_MS = 600;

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
            className={`inline-flex min-h-[32px] items-center gap-1 rounded-[6px] border px-2.5 text-[11px] font-medium transition-colors ${
              isFlaggedRevision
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

interface QuestionTableProps {
  questions: Question[];
  showFilters?: boolean;
  allowDeleteCustomOnly?: boolean;
  emptyMessage?: string;
}

export function QuestionTable({
  questions,
  showFilters = true,
  allowDeleteCustomOnly = true,
  emptyMessage = "No questions match the current filters.",
}: QuestionTableProps) {
  const { snapshot, isGuest, openAuthPrompt, updateQuestionProgress, deleteQuestion } = useDsa();

  const [platformFilter, setPlatformFilter] = useState<"all" | Platform>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | Difficulty>("all");
  const [patternFilter, setPatternFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ProgressStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [expandedDescIds, setExpandedDescIds] = useState<Record<string, boolean>>({});
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);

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

  const activeFilterCount =
    (platformFilter !== "all" ? 1 : 0) +
    (difficultyFilter !== "all" ? 1 : 0) +
    (patternFilter !== "all" ? 1 : 0) +
    (statusFilter !== "all" ? 1 : 0);

  const clearAllFilters = () => {
    setPlatformFilter("all");
    setDifficultyFilter("all");
    setPatternFilter("all");
    setStatusFilter("all");
    setSearchQuery("");
    setPage(1);
  };

  const filtered = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (platformFilter !== "all" && q.platform !== platformFilter) return false;
      if (difficultyFilter !== "all" && q.difficulty !== difficultyFilter) return false;
      if (patternFilter !== "all") {
        const assigns = snapshot.assignments.filter((a) => a.questionId === q.id);
        const hasPattern = assigns.some((a) => {
          const tp = snapshot.topicPatterns.find((item) => item.id === a.topicPatternId);
          return tp?.patternId === patternFilter;
        });
        if (!hasPattern) return false;
      }
      const status = snapshot.progressByQuestionId[q.id]?.status ?? "not_started";
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (
        qLower &&
        !q.title.toLowerCase().includes(qLower) &&
        !q.platformProblemId.toLowerCase().includes(qLower)
      ) {
        return false;
      }
      return true;
    });
  }, [
    questions,
    platformFilter,
    difficultyFilter,
    patternFilter,
    statusFilter,
    searchQuery,
    snapshot.progressByQuestionId,
    snapshot.assignments,
    snapshot.topicPatterns,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pagedQuestions = useMemo(
    () => filtered.slice(startIndex, startIndex + PAGE_SIZE),
    [filtered, startIndex]
  );

  const selectedPatternName =
    patternFilter === "all"
      ? null
      : (snapshot.patterns.find((p) => p.id === patternFilter)?.name ?? "Pattern");

  const getPatternLabels = (questionId: string) => {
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
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {showFilters ? (
        <>
          {/* Mobile Search + Filter Sheet Trigger */}
          <div className="space-y-2 md:hidden">
            <div className="flex items-center gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search title or #ID..."
                className="min-h-[44px] min-w-0 flex-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] placeholder-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[8px] border px-3 text-xs font-semibold transition-colors ${activeFilterCount > 0
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
              </button>
            </div>

            {activeFilterCount > 0 || searchQuery.trim() ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {platformFilter !== "all" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPlatformFilter("all");
                      setPage(1);
                    }}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text)]"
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
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text)]"
                  >
                    <span>Diff: {difficultyFilter}</span>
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
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text)]"
                  >
                    <span>{selectedPatternName}</span>
                    <X className="h-3 w-3 text-[var(--text-secondary)]" />
                  </button>
                ) : null}
                {statusFilter !== "all" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter("all");
                      setPage(1);
                    }}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--text)]"
                  >
                    <span>Status: {statusFilter.replace("_", " ")}</span>
                    <X className="h-3 w-3 text-[var(--text-secondary)]" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex min-h-[30px] items-center px-1.5 text-[11px] font-medium text-[var(--accent)]"
                >
                  Clear all
                </button>
              </div>
            ) : null}
          </div>

          {/* Mobile Filter Bottom Sheet */}
          {mobileFiltersOpen ? (
            <div
              className="fixed inset-0 z-50 flex items-end bg-black/50 backdrop-blur-[2px] md:hidden"
              onClick={() => setMobileFiltersOpen(false)}
              role="dialog"
              aria-modal="true"
              aria-label="Filter questions"
            >
              <div
                className="w-full max-h-[85dvh] overflow-y-auto rounded-t-[16px] border-t border-[var(--border)] bg-[var(--surface)] p-4 pb-[calc(env(safe-area-inset-bottom)+16px)] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
                  <div>
                    <h3 className="text-lg font-medium text-[var(--text)]">Filter Questions</h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {filtered.length} matching problem{filtered.length === 1 ? "" : "s"}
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
                      <option value="all">All Patterns</option>
                      {snapshot.patterns.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>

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
                    Show {filtered.length}
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {/* Desktop Horizontal Filter Bar */}
          <div className="surface-panel hidden flex-wrap items-center gap-2.5 rounded-[10px] p-3.5 md:flex">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search title or problem ID..."
              className="min-w-[200px] flex-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-sm text-[var(--text)] placeholder-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
            />
            <select
              aria-label="Filter by platform"
              value={platformFilter}
              onChange={(e) => {
                setPlatformFilter(e.target.value as "all" | Platform);
                setPage(1);
              }}
              className="w-auto rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)]"
            >
              <option value="all">All Platforms</option>
              <option value="leetcode">LeetCode</option>
              <option value="codeforces">Codeforces</option>
            </select>
            <select
              aria-label="Filter by difficulty"
              value={difficultyFilter}
              onChange={(e) => {
                setDifficultyFilter(e.target.value as "all" | Difficulty);
                setPage(1);
              }}
              className="w-auto rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)]"
            >
              <option value="all">All Difficulties</option>
              <option value="beginner">Beginner</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            <select
              aria-label="Filter by pattern"
              value={patternFilter}
              onChange={(e) => {
                setPatternFilter(e.target.value);
                setPage(1);
              }}
              className="w-auto rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)]"
            >
              <option value="all">All Patterns</option>
              {snapshot.patterns.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by completion status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "all" | ProgressStatus);
                setPage(1);
              }}
              className="w-auto rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)]"
            >
              <option value="all">All Statuses</option>
              <option value="not_started">Not Started</option>
              <option value="attempted">Attempted</option>
              <option value="solved">Solved</option>
              <option value="needs_revision">Needs Revision</option>
            </select>
            {activeFilterCount > 0 || searchQuery.trim() ? (
              <button
                type="button"
                onClick={clearAllFilters}
                className="rounded-[6px] px-2.5 py-1.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)]"
              >
                Reset
              </button>
            ) : null}
          </div>
        </>
      ) : null}

      {filtered.length === 0 ? (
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
          <div className="space-y-2.5 md:hidden">
            {pagedQuestions.map((q) => {
              const prog = snapshot.progressByQuestionId[q.id];
              const status: ProgressStatus = prog?.status ?? "not_started";
              const patternLabels = getPatternLabels(q.id);
              const isExpanded = expandedId === q.id;
              const descExpanded = Boolean(expandedDescIds[q.id]);
              const hasNotes = Boolean(
                prog?.personalNotes?.trim() ||
                  prog?.mistakes?.trim() ||
                  prog?.revisionDueAt
              );
              return (
                <div key={q.id} className="surface-panel rounded-[10px] p-3.5">
                  <a
                    href={q.canonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-start gap-1.5 text-sm font-semibold leading-snug text-[var(--text)] hover:text-[var(--accent)]"
                  >
                    <span className="shrink-0 pt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                      #{q.platformProblemId}
                    </span>
                    <span className="break-words">{q.title}</span>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                  </a>

                  {q.learningObjective ? (
                    <div className="mt-1">
                      <p
                        className={`text-xs leading-relaxed text-[var(--text-secondary)] ${descExpanded ? "" : "line-clamp-2"
                          }`}
                      >
                        {q.learningObjective}
                      </p>
                      {q.learningObjective.length > 95 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedDescIds((prev) => ({
                              ...prev,
                              [q.id]: !prev[q.id],
                            }))
                          }
                          className="mt-0.5 inline-flex min-h-[30px] items-center text-xs font-semibold text-[var(--accent)]"
                        >
                          {descExpanded ? "Show less" : "Read more"}
                        </button>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <PlatformBadge platform={q.platform} />
                    <DifficultyBadge difficulty={q.difficulty} codeforcesRating={q.codeforcesRating} />
                    {patternLabels.map((p) => (
                      <span
                        key={p.id}
                        className="max-w-full truncate rounded bg-[var(--surface-2)] px-2 py-0.5 text-[11px] text-[var(--text)]"
                      >
                        {p.label}
                      </span>
                    ))}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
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
                    <button
                      type="button"
                      onClick={() =>
                        isGuest
                          ? openAuthPrompt("save personal notes and mistake logs")
                          : setExpandedId(isExpanded ? null : q.id)
                      }
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-[6px] border px-3 text-xs font-medium ${hasNotes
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
                    <th className="px-4 py-3">Pattern</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {pagedQuestions.map((q) => {
                    const prog = snapshot.progressByQuestionId[q.id];
                    const status: ProgressStatus = prog?.status ?? "not_started";
                    const isExpanded = expandedId === q.id;
                    const patternLabels = getPatternLabels(q.id);

                    return (
                      <React.Fragment key={q.id}>
                        <tr className="transition-colors hover:bg-[var(--surface-2)]/50">
                          <td className="px-4 py-3.5 align-top">
                            <a
                              href={q.canonicalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-medium text-[var(--text)] hover:text-[var(--accent)] hover:underline"
                            >
                              <span className="font-mono text-xs text-[var(--text-secondary)]">
                                #{q.platformProblemId}
                              </span>
                              <span>{q.title}</span>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                            </a>
                            <p className="mt-1 max-w-lg text-xs leading-relaxed text-[var(--text-secondary)]">
                              {q.learningObjective}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <PlatformBadge platform={q.platform} />
                            <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                              {q.submissionFormat === "function_based" ? "Function" : "Full I/O"}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <DifficultyBadge
                              difficulty={q.difficulty}
                              codeforcesRating={q.codeforcesRating}
                            />
                            {q.estimatedMinutes ? (
                              <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                                ~{q.estimatedMinutes}m
                              </div>
                            ) : null}
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <div className="flex flex-wrap gap-1">
                              {patternLabels.map((p) => (
                                <span
                                  key={p.id}
                                  className={`rounded-[4px] px-2 py-0.5 text-[11px] ${p.isPrimary
                                    ? "bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                                    : "bg-[var(--surface-2)] text-[var(--text-secondary)]"
                                    }`}
                                >
                                  {p.label}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 align-top">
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
                          <td className="px-4 py-3.5 text-right align-top">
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
                                  : "Add"}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="h-3 w-3" />
                              ) : (
                                <ChevronDown className="h-3 w-3" />
                              )}
                            </button>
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

          {totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
              <span className="font-mono">
                Showing {startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage(Math.max(1, safePage - 1))}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 font-medium text-[var(--text)] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <span className="font-mono text-[var(--text)]">
                  {safePage}/{totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage(Math.min(totalPages, safePage + 1))}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 font-medium text-[var(--text)] disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
