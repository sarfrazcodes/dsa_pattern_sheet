"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  ExternalLink,
  FileText,
  FilterX,
  Lock,
  RotateCcw,
  Save,
  Search,
} from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import type { Difficulty, Platform, ProgressStatus, Question } from "@/domain/types";
import { calculateTopicPatternProgress } from "@/domain/progress";
import {
  DifficultyBadge,
  PlatformBadge,
  ProgressBar,
  StatusSelect,
} from "@/components/ui/Badges";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { DsaEmptyState, DsaErrorState, DsaLoadingState } from "@/components/ui/DsaLoadingState";
import { formatExternalId, QuestionDetailModal } from "@/components/questions/QuestionDetailModal";

type StatusFilter = "all" | "unattempted" | "attempted" | "incorrect" | "solved";
type DifficultyFilter = "all" | "easy" | "medium" | "hard";
type PlatformFilter = "all" | Platform;
type SortMode = "recommended" | "difficulty" | "recent" | "alphabetical";

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  beginner: 0,
  easy: 1,
  medium: 2,
  hard: 3,
};

interface PatternPracticeViewProps {
  topicPatternId: string;
  topicSlug: string;
  patternSlug: string;
  patternName: string;
  topicName: string;
}

export function PatternPracticeView({
  topicPatternId,
  topicSlug,
  patternSlug,
  patternName,
  topicName,
}: PatternPracticeViewProps) {
  const {
    snapshot,
    isGuest,
    loadState,
    loadError,
    retryLoad,
    openAuthPrompt,
    updateQuestionProgress,
  } = useDsa();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("all");
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>("all");
  const [companyFilter, setCompanyFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortMode, setSortMode] = useState<SortMode>("recommended");

  const [detailQuestion, setDetailQuestion] = useState<Question | null>(null);
  const [openNotesId, setOpenNotesId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>("");
  const [mistakeDraft, setMistakeDraft] = useState<string>("");
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  const resolvedTopicPatternId = useMemo(() => {
    const topic = snapshot.topics.find((t) => t.slug === topicSlug);
    if (topic) {
      const tp = snapshot.topicPatterns.find(
        (item) => item.topicId === topic.id && item.slug === patternSlug
      );
      if (tp) return tp.id;
    }
    return topicPatternId;
  }, [snapshot.topics, snapshot.topicPatterns, topicSlug, patternSlug, topicPatternId]);

  const stats = useMemo(
    () =>
      calculateTopicPatternProgress(
        resolvedTopicPatternId,
        snapshot.assignments,
        snapshot.questions,
        snapshot.progressByQuestionId
      ),
    [resolvedTopicPatternId, snapshot.assignments, snapshot.questions, snapshot.progressByQuestionId]
  );

  // Build pattern label lookups for other associated patterns on each question
  const otherPatternsByQuestionId = useMemo(() => {
    const tpById = new Map(snapshot.topicPatterns.map((tp) => [tp.id, tp]));
    const patById = new Map(snapshot.patterns.map((p) => [p.id, p]));
    const topById = new Map(snapshot.topics.map((t) => [t.id, t]));
    const map = new Map<
      string,
      Array<{ id: string; isPrimary: boolean; label: string }>
    >();

    for (const a of snapshot.assignments) {
      const tp = tpById.get(a.topicPatternId);
      if (!tp) continue;
      const p = patById.get(tp.patternId);
      const t = topById.get(tp.topicId);
      if (!p || !t) continue;
      const list = map.get(a.questionId) ?? [];
      list.push({
        id: tp.id,
        isPrimary: a.isPrimary,
        label: `${t.name} · ${p.name}`,
      });
      map.set(a.questionId, list);
    }
    return map;
  }, [snapshot.assignments, snapshot.topicPatterns, snapshot.patterns, snapshot.topics]);

  const orderedBaseQuestions = useMemo(() => {
    const assigns = snapshot.assignments
      .filter((a) => a.topicPatternId === resolvedTopicPatternId)
      .sort((a, b) => a.progressionOrder - b.progressionOrder);
    const qMap = new Map(snapshot.questions.map((q) => [q.id, q]));
    const orderByQId = new Map<string, number>();
    const list: Question[] = [];
    const seen = new Set<string>();

    for (const a of assigns) {
      if (seen.has(a.questionId)) continue;
      const q = qMap.get(a.questionId);
      if (!q || !q.isPublished) continue;
      seen.add(a.questionId);
      orderByQId.set(q.id, a.progressionOrder);
      list.push(q);
    }

    // If progressionOrder wasn't differentiated, fall back cleanly to Easy -> Medium -> Hard
    return list.sort((a, b) => {
      const oa = orderByQId.get(a.id) ?? 9999;
      const ob = orderByQId.get(b.id) ?? 9999;
      if (oa !== ob) return oa - ob;
      return DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
    });
  }, [snapshot.assignments, snapshot.questions, resolvedTopicPatternId]);

  const companyOptions = useMemo(() => {
    const map = new Map<string, { id: string; name: string; count: number }>();
    for (const q of orderedBaseQuestions) {
      for (const c of q.companies) {
        const cur = map.get(c.companyId);
        if (cur) cur.count += 1;
        else map.set(c.companyId, { id: c.companyId, name: c.companyName, count: 1 });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [orderedBaseQuestions]);

  const platformOptions = useMemo(() => {
    const set = new Set<Platform>();
    for (const q of orderedBaseQuestions) set.add(q.platform);
    return Array.from(set);
  }, [orderedBaseQuestions]);

  const statusCounts = useMemo(() => {
    let unattempted = 0;
    let attempted = 0;
    let incorrect = 0;
    let solved = 0;
    for (const q of orderedBaseQuestions) {
      const st: ProgressStatus = isGuest
        ? "not_started"
        : snapshot.progressByQuestionId[q.id]?.status ?? "not_started";
      if (st === "not_started") unattempted += 1;
      else if (st === "attempted") attempted += 1;
      else if (st === "needs_revision") incorrect += 1;
      else if (st === "solved") solved += 1;
    }
    return {
      all: orderedBaseQuestions.length,
      unattempted,
      attempted,
      incorrect,
      solved,
    };
  }, [orderedBaseQuestions, snapshot.progressByQuestionId, isGuest]);

  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = orderedBaseQuestions.filter((q) => {
      const prog = snapshot.progressByQuestionId[q.id];
      const st: ProgressStatus = isGuest ? "not_started" : prog?.status ?? "not_started";

      if (statusFilter === "unattempted" && st !== "not_started") return false;
      if (statusFilter === "attempted" && st !== "attempted") return false;
      if (statusFilter === "incorrect" && st !== "needs_revision") return false;
      if (statusFilter === "solved" && st !== "solved") return false;

      if (difficultyFilter === "easy" && q.difficulty !== "easy" && q.difficulty !== "beginner") {
        return false;
      }
      if (difficultyFilter === "medium" && q.difficulty !== "medium") return false;
      if (difficultyFilter === "hard" && q.difficulty !== "hard") return false;

      if (platformFilter !== "all" && q.platform !== platformFilter) return false;
      if (companyFilter !== "all" && !q.companies.some((c) => c.companyId === companyFilter)) {
        return false;
      }

      if (query) {
        const matchesTitle = q.title.toLowerCase().includes(query);
        const matchesId = q.platformProblemId.toLowerCase().includes(query);
        const matchesHint = q.learningObjective.toLowerCase().includes(query);
        const matchesCompany = q.companies.some((c) => c.companyName.toLowerCase().includes(query));
        if (!matchesTitle && !matchesId && !matchesHint && !matchesCompany) return false;
      }

      return true;
    });

    if (sortMode === "difficulty") {
      return [...filtered].sort(
        (a, b) => DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty]
      );
    }
    if (sortMode === "alphabetical") {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortMode === "recent") {
      return [...filtered].sort((a, b) => {
        const ta = snapshot.progressByQuestionId[a.id]?.updatedAt ?? "";
        const tb = snapshot.progressByQuestionId[b.id]?.updatedAt ?? "";
        return tb.localeCompare(ta);
      });
    }
    return filtered;
  }, [
    orderedBaseQuestions,
    snapshot.progressByQuestionId,
    isGuest,
    statusFilter,
    difficultyFilter,
    platformFilter,
    companyFilter,
    searchQuery,
    sortMode,
  ]);

  const hasActiveFilters =
    statusFilter !== "all" ||
    difficultyFilter !== "all" ||
    platformFilter !== "all" ||
    companyFilter !== "all" ||
    searchQuery.trim() !== "";

  const resetFilters = () => {
    setStatusFilter("all");
    setDifficultyFilter("all");
    setPlatformFilter("all");
    setCompanyFilter("all");
    setSearchQuery("");
    setSortMode("recommended");
  };

  const handleOpenNotes = (q: Question) => {
    if (isGuest) {
      openAuthPrompt("save personal notes and mistake logs");
      return;
    }
    if (openNotesId === q.id) {
      setOpenNotesId(null);
      return;
    }
    const prog = snapshot.progressByQuestionId[q.id];
    setNoteDraft(prog?.personalNotes ?? "");
    setMistakeDraft(prog?.mistakes ?? "");
    setOpenNotesId(q.id);
  };

  const handleSaveNotes = (qId: string) => {
    updateQuestionProgress(qId, {
      personalNotes: noteDraft,
      mistakes: mistakeDraft,
    });
    setSavedNoticeId(qId);
    window.setTimeout(() => setSavedNoticeId((cur) => (cur === qId ? null : cur)), 2000);
  };

  if (loadState === "loading") {
    return (
      <div className="min-h-[420px]">
        <DsaLoadingState
          label={`Loading ${patternName} practice questions...`}
          variant="rows"
          count={6}
          delayMs={0}
        />
      </div>
    );
  }

  if (loadState === "error") {
    return <DsaErrorState message={loadError} onRetry={retryLoad} />;
  }

  const remaining = Math.max(0, stats.total - (isGuest ? 0 : stats.solved));

  return (
    <div className="space-y-5">
      {/* Top Progress Strip */}
      <section className="surface-panel grid grid-cols-2 gap-3 rounded-[10px] p-4 sm:grid-cols-5 sm:gap-4 sm:p-5">
        <div>
          <div className="text-xs text-[var(--text-secondary)]">Total</div>
          <div className="mt-0.5 font-serif text-2xl text-[var(--text)]">{stats.total}</div>
        </div>
        <div>
          <div className="text-xs text-[var(--text-secondary)]">Solved</div>
          <div className="mt-0.5 font-serif text-2xl text-[var(--accent)]">
            {isGuest ? 0 : stats.solved}
          </div>
        </div>
        <div>
          <div className="text-xs text-[var(--text-secondary)]">Attempted</div>
          <div className="mt-0.5 font-serif text-2xl text-[var(--accent-secondary)]">
            {isGuest ? 0 : stats.attempted}
          </div>
        </div>
        <div>
          <div className="text-xs text-[var(--text-secondary)]">Remaining</div>
          <div className="mt-0.5 font-serif text-2xl text-[var(--text)]">{remaining}</div>
        </div>
        <div className="col-span-2 flex flex-col justify-center sm:col-span-1">
          <ProgressBar percent={isGuest ? 0 : stats.completionPercent} label="Progress" />
        </div>
      </section>

      {isGuest ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span>Sign in to save Solved status, attempts, revision flags, and personal notes.</span>
          </div>
          <Link
            href={`/login?redirect=${encodeURIComponent(`/patterns/${topicSlug}/${patternSlug}/practice`)}`}
            className="font-semibold text-[var(--accent)] hover:underline"
          >
            Sign in →
          </Link>
        </div>
      ) : null}

      {/* Unified Filter + Search + Sort Bar */}
      <section aria-label="Filter questions" className="surface-panel space-y-3 rounded-[12px] p-4">
        {/* Status Pills */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
          {(
            [
              { id: "all", label: `All (${statusCounts.all})` },
              { id: "unattempted", label: `Unattempted (${statusCounts.unattempted})` },
              { id: "attempted", label: `Attempted (${statusCounts.attempted})` },
              { id: "incorrect", label: `Needs Revision (${statusCounts.incorrect})` },
              { id: "solved", label: `Solved (${statusCounts.solved})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`shrink-0 rounded-[8px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === tab.id
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search + Difficulty + Platform + Company + Sort */}
        <div className="grid grid-cols-1 gap-2.5 border-t border-[var(--border)] pt-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
          <label className="relative flex-1 lg:min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, ID, hint, or company..."
              aria-label="Search pattern questions"
              className="min-h-[40px] w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] pl-8 pr-3 text-xs text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </label>

          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as DifficultyFilter)}
            className="min-h-[40px] rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs font-medium text-[var(--text)]"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <select
            aria-label="Filter by platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value as PlatformFilter)}
            className="min-h-[40px] rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs font-medium text-[var(--text)]"
          >
            <option value="all">All Platforms</option>
            {platformOptions.map((plat) => (
              <option key={plat} value={plat}>
                {plat === "leetcode"
                  ? "LeetCode"
                  : plat === "codeforces"
                  ? "Codeforces"
                  : plat === "geeksforgeeks"
                  ? "GeeksforGeeks"
                  : "CodeChef"}
              </option>
            ))}
          </select>

          {companyOptions.length > 0 ? (
            <select
              aria-label="Filter by company"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              className="min-h-[40px] rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs font-medium text-[var(--text)]"
            >
              <option value="all">All Companies ({companyOptions.length})</option>
              {companyOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.count})
                </option>
              ))}
            </select>
          ) : null}

          <select
            aria-label="Sort questions"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="min-h-[40px] rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs font-medium text-[var(--text)]"
          >
            <option value="recommended">Recommended Order</option>
            <option value="difficulty">Difficulty (Easy → Hard)</option>
            <option value="recent">Recently Attempted</option>
            <option value="alphabetical">Alphabetical (A → Z)</option>
          </select>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[8px] border border-[var(--border)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)]"
            >
              <FilterX className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          ) : null}
        </div>
      </section>

      {/* Question Cards List */}
      {filteredQuestions.length === 0 ? (
        <DsaEmptyState
          title="No questions match these filters"
          description={
            orderedBaseQuestions.length === 0
              ? `No published questions are assigned to ${patternName} in ${topicName} yet.`
              : "Adjust your status, difficulty, platform, company, or search query."
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-3d btn-3d-secondary px-4 py-2 text-xs"
              >
                Clear Filters
              </button>
            ) : null
          }
        />
      ) : (
        <div className="space-y-3">
          <div className="font-mono text-xs text-[var(--text-secondary)]">
            Showing {filteredQuestions.length} of {orderedBaseQuestions.length} questions
          </div>

          {filteredQuestions.map((q) => {
            const prog = snapshot.progressByQuestionId[q.id];
            const status: ProgressStatus = isGuest ? "not_started" : prog?.status ?? "not_started";
            const otherLabels = (otherPatternsByQuestionId.get(q.id) ?? []).filter(
              (l) => l.id !== resolvedTopicPatternId
            );
            const notesOpen = openNotesId === q.id;

            const cardBorder =
              status === "solved"
                ? "border-[var(--status-solved-border)]"
                : status === "needs_revision"
                ? "border-[var(--status-revision-border)]"
                : status === "attempted"
                ? "border-[var(--status-attempted-border)]"
                : "border-[var(--border)]";

            return (
              <article
                key={q.id}
                className={`surface-panel rounded-[10px] border p-4 transition-colors ${cardBorder}`}
              >
                <div className="flex flex-col gap-3.5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1 space-y-2">
                    {/* Title Row */}
                    <div className="flex flex-wrap items-baseline gap-2">
                      {typeof q.questionNumber === "number" ? (
                        <span className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
                          #{q.questionNumber}
                        </span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setDetailQuestion(q)}
                        className="text-left font-serif text-lg font-medium leading-snug text-[var(--text)] hover:text-[var(--accent)] sm:text-xl"
                      >
                        {q.title}
                      </button>
                    </div>

                    {/* Badges Row */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <PlatformBadge platform={q.platform} />
                      <span className="font-mono text-xs text-[var(--text-secondary)]">
                        {formatExternalId(q)}
                      </span>
                      <DifficultyBadge
                        difficulty={q.difficulty}
                        codeforcesRating={q.codeforcesRating}
                      />
                      {status !== "not_started" ? (
                        <span
                          className={`rounded px-2 py-0.5 font-mono text-xs font-medium ${
                            status === "solved"
                              ? "bg-[var(--status-solved-bg)] text-[var(--status-solved-fg)]"
                              : status === "needs_revision"
                              ? "bg-[var(--status-revision-bg)] text-[var(--status-revision-fg)]"
                              : "bg-[var(--status-attempted-bg)] text-[var(--status-attempted-fg)]"
                          }`}
                        >
                          {status === "solved"
                            ? "Solved"
                            : status === "needs_revision"
                            ? "Needs Revision"
                            : "Attempted"}
                        </span>
                      ) : (
                        <span className="rounded bg-[var(--surface-2)] px-2 py-0.5 font-mono text-xs text-[var(--text-secondary)]">
                          Unattempted
                        </span>
                      )}
                    </div>

                    {/* One-line hint */}
                    {q.learningObjective ? (
                      <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        {q.learningObjective}
                      </p>
                    ) : null}

                    {/* Companies with Logos + Related Patterns */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {q.companies.slice(0, 5).map((c) => (
                        <button
                          key={c.companyId}
                          type="button"
                          onClick={() => setCompanyFilter(c.companyId)}
                          title={`${c.companyName} (${c.evidenceType}) — Filter by company`}
                          className={`inline-flex items-center gap-1.5 rounded-[5px] border px-2 py-0.5 text-xs font-medium transition-colors ${
                            companyFilter === c.companyId
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                              : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)]"
                          }`}
                        >
                          <CompanyLogo name={c.companyName} size="xs" />
                          <span>{c.companyName}</span>
                        </button>
                      ))}
                      {q.companies.length > 5 ? (
                        <span className="font-mono text-xs text-[var(--text-secondary)]">
                          +{q.companies.length - 5} more
                        </span>
                      ) : null}
                      {otherLabels.slice(0, 2).map((l) => (
                        <span
                          key={l.id}
                          className="rounded bg-[var(--surface-2)] px-2 py-0.5 text-xs text-[var(--text-secondary)]"
                        >
                          {l.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Practice Actions */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3 lg:w-72 lg:shrink-0 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={q.canonicalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-3d btn-3d-primary min-h-[38px] px-3.5 py-1.5 text-xs"
                      >
                        <span>Open Problem</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() => setDetailQuestion(q)}
                        className="btn-3d btn-3d-secondary min-h-[38px] px-3 py-1.5 text-xs"
                      >
                        Details
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusSelect
                        value={status}
                        locked={isGuest}
                        onLockedClick={() => openAuthPrompt("update problem progress")}
                        onChange={(nextStatus) =>
                          updateQuestionProgress(q.id, {
                            status: nextStatus,
                            incrementAttempt:
                              nextStatus === "attempted" || nextStatus === "solved",
                          })
                        }
                      />

                      {status !== "attempted" ? (
                        <button
                          type="button"
                          onClick={() =>
                            isGuest
                              ? openAuthPrompt("mark problem attempted")
                              : updateQuestionProgress(q.id, {
                                  status: "attempted",
                                  incrementAttempt: true,
                                })
                          }
                          className="min-h-[34px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
                        >
                          Mark Attempted
                        </button>
                      ) : null}

                      {status !== "solved" ? (
                        <button
                          type="button"
                          onClick={() =>
                            isGuest
                              ? openAuthPrompt("mark problem solved")
                              : updateQuestionProgress(q.id, {
                                  status: "solved",
                                  incrementAttempt: true,
                                })
                          }
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-[6px] border border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] px-2.5 py-1 text-xs font-medium text-[var(--status-solved-fg)] hover:opacity-90"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Mark Solved</span>
                        </button>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => handleOpenNotes(q)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs text-[var(--text)] hover:border-[var(--accent)]"
                      >
                        <FileText className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span>Notes</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          isGuest
                            ? openAuthPrompt("add problem to revision queue")
                            : updateQuestionProgress(q.id, {
                                status:
                                  status === "needs_revision" ? "attempted" : "needs_revision",
                              })
                        }
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-[6px] border px-2.5 py-1 text-xs font-medium transition-colors ${
                          status === "needs_revision"
                            ? "border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] text-[var(--status-revision-fg)]"
                            : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                        }`}
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>
                          {status === "needs_revision" ? "In Revision" : "Add to Revision"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Inline Personal Notes & Mistakes Drawer */}
                {notesOpen ? (
                  <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-3.5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block space-y-1 text-xs">
                        <span className="font-semibold text-[var(--text)]">Personal Notes</span>
                        <textarea
                          rows={3}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Key insight, time/space note, or edge cases..."
                          className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-2.5 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </label>
                      <label className="block space-y-1 text-xs">
                        <span className="font-semibold text-[var(--text)]">
                          Mistakes &amp; Edge Cases
                        </span>
                        <textarea
                          rows={3}
                          value={mistakeDraft}
                          onChange={(e) => setMistakeDraft(e.target.value)}
                          placeholder="What tripped you up on the first try?"
                          className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-2.5 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </label>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-[var(--accent)]">
                        {savedNoticeId === q.id ? "Saved to your account" : ""}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setOpenNotesId(null)}
                          className="rounded-[6px] border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text)]"
                        >
                          Close
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveNotes(q.id)}
                          className="btn-3d btn-3d-primary px-3.5 py-1.5 text-xs"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>Save Notes</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      <QuestionDetailModal
        question={detailQuestion}
        patternLabels={
          detailQuestion ? otherPatternsByQuestionId.get(detailQuestion.id) ?? [] : []
        }
        onClose={() => setDetailQuestion(null)}
      />
    </div>
  );
}
