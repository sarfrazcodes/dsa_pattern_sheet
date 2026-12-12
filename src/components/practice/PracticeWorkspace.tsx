"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Filter,
  Info,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Shuffle,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import type {
  Difficulty,
  Platform,
  ProgressStatus,
  Question,
} from "@/domain/types";
import {
  buildScopedPatternList,
  filterAndRankQuestions,
  getTopicFilterOptions,
  type EvidenceFilterMode,
} from "@/lib/curriculum/enrichQuestions";
import {
  buildCompanyDirectoryFromQuestions,
  buildPracticeSessionQueue,
  computePracticeSummaryStats,
} from "@/domain/practiceSession";
import { CompanyMultiSelect } from "@/components/questions/CompanyMultiSelect";
import { formatExternalId, QuestionDetailModal } from "@/components/questions/QuestionDetailModal";
import { DifficultyBadge, PlatformBadge, StatusSelect } from "@/components/ui/Badges";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { DsaErrorState, DsaLoadingState } from "@/components/ui/DsaLoadingState";

const PAGE_SIZE = 30;

type PracticeSortMode = "rank" | "number_asc" | "difficulty_asc" | "platform_asc" | "title_asc";

interface PracticeWorkspaceProps {
  /** Pre-selected company slug from /practice/[companySlug] route */
  initialCompanySlug?: string;
  /** Optional SSR-supplied company display name for instant first-paint H1 */
  initialCompanyName?: string;
  /** Optional SSR-supplied question count for instant metadata/preview */
  initialCompanyCount?: number;
}

export function PracticeWorkspace({
  initialCompanySlug,
  initialCompanyName,
  initialCompanyCount,
}: PracticeWorkspaceProps) {
  const searchParams = useSearchParams();
  const {
    snapshot,
    isGuest,
    openAuthPrompt,
    updateQuestionProgress,
    loadState,
    loadError,
    retryLoad,
  } = useDsa();

  const urlCompanyParam = initialCompanySlug ?? searchParams.get("company") ?? "";

  const [selectedCompanyIds, setSelectedCompanyIds] = useState<string[]>([]);
  const [appliedInitialSlug, setAppliedInitialSlug] = useState<string>("");
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState<"all" | Platform>("all");
  const [difficulty, setDifficulty] = useState<"all" | Difficulty>("all");
  const [topicSlug, setTopicSlug] = useState<string>("all");
  const [patternId, setPatternId] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ProgressStatus>("all");
  const [evidenceFilter, setEvidenceFilter] = useState<EvidenceFilterMode>("all");
  const [sortBy, setSortBy] = useState<PracticeSortMode>("number_asc");
  const [page, setPage] = useState(1);

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [expandedCompanyRows, setExpandedCompanyRows] = useState<Record<string, boolean>>({});
  const [expandedNotesId, setExpandedNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [detailQuestion, setDetailQuestion] = useState<Question | null>(null);

  // Practice Session State
  const [sessionConfigOpen, setSessionConfigOpen] = useState(false);
  const [sessionLimit, setSessionLimit] = useState<10 | 20 | 30 | "all">(10);
  const [sessionShuffle, setSessionShuffle] = useState(true);
  const [activeSessionQueue, setActiveSessionQueue] = useState<Question[] | null>(null);
  const [sessionIdx, setSessionIdx] = useState(0);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  // Build real company directory directly from database records
  const companyDirectory = useMemo(
    () => buildCompanyDirectoryFromQuestions(snapshot.companies ?? [], snapshot.questions),
    [snapshot.companies, snapshot.questions]
  );

  // Sync URL ?company=slug or route [companySlug] cleanly once companies load
  useEffect(() => {
    const cleanSlug = urlCompanyParam.trim().toLowerCase();
    if (!cleanSlug || cleanSlug === appliedInitialSlug || companyDirectory.length === 0) {
      return;
    }
    const slugs = cleanSlug.split(",").map((s) => s.trim()).filter(Boolean);
    const matchedIds = slugs
      .map((s) => companyDirectory.find((entry) => entry.company.slug === s)?.company.id)
      .filter((id): id is string => Boolean(id));
    if (matchedIds.length > 0) {
      setSelectedCompanyIds(matchedIds);
      setAppliedInitialSlug(cleanSlug);
    }
  }, [urlCompanyParam, appliedInitialSlug, companyDirectory]);

  // Session elapsed clock
  useEffect(() => {
    if (!activeSessionQueue) return;
    const timer = window.setInterval(() => setSessionSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [activeSessionQueue]);

  // Reset pattern filter if chosen pattern doesn't exist under newly selected topic
  const scopedPatterns = useMemo(
    () =>
      buildScopedPatternList({
        topicSlug,
        topics: snapshot.topics,
        patterns: snapshot.patterns,
        topicPatterns: snapshot.topicPatterns,
      }),
    [topicSlug, snapshot.topics, snapshot.patterns, snapshot.topicPatterns]
  );

  useEffect(() => {
    if (patternId !== "all" && !scopedPatterns.some((p) => p.id === patternId)) {
      setPatternId("all");
    }
  }, [patternId, scopedPatterns]);

  const topicOptions = useMemo(() => getTopicFilterOptions(snapshot.topics), [snapshot.topics]);

  const selectedCompanies = useMemo(() => {
    const set = new Set(selectedCompanyIds);
    return companyDirectory.filter((d) => set.has(d.company.id));
  }, [companyDirectory, selectedCompanyIds]);

  // All matching questions across selected filters (unpaginated for summary & practice session)
  const fullFilteredResult = useMemo(
    () =>
      filterAndRankQuestions({
        questions: snapshot.questions.filter((q) => q.isPublished),
        topics: snapshot.topics,
        patterns: snapshot.patterns,
        topicPatterns: snapshot.topicPatterns,
        assignments: snapshot.assignments,
        companies: snapshot.companies,
        progressByQuestionId: snapshot.progressByQuestionId,
        isGuest,
        filters: {
          query,
          platform,
          difficulty,
          topicSlug,
          patternId,
          companyIds: selectedCompanyIds,
          status: statusFilter,
          evidenceFilter,
          sort: query.trim() && sortBy === "number_asc" ? "rank" : sortBy,
          page: 1,
          pageSize: 1000,
        },
      }),
    [
      snapshot,
      isGuest,
      query,
      platform,
      difficulty,
      topicSlug,
      patternId,
      selectedCompanyIds,
      statusFilter,
      evidenceFilter,
      sortBy,
    ]
  );

  const summaryStats = useMemo(
    () =>
      computePracticeSummaryStats({
        questions: fullFilteredResult.items,
        topics: snapshot.topics,
        patterns: snapshot.patterns,
        topicPatterns: snapshot.topicPatterns,
        assignments: snapshot.assignments,
        selectedCompanyIds,
      }),
    [
      fullFilteredResult.items,
      snapshot.topics,
      snapshot.patterns,
      snapshot.topicPatterns,
      snapshot.assignments,
      selectedCompanyIds,
    ]
  );

  useEffect(() => {
    setPage(1);
  }, [
    selectedCompanyIds,
    query,
    platform,
    difficulty,
    topicSlug,
    patternId,
    statusFilter,
    evidenceFilter,
    sortBy,
  ]);

  const totalCount = fullFilteredResult.totalCount;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = fullFilteredResult.items.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  // Build pattern labels lookup per question
  const patternLabelsByQ = useMemo(() => {
    const tpMap = new Map(snapshot.topicPatterns.map((tp) => [tp.id, tp]));
    const topMap = new Map(snapshot.topics.map((t) => [t.id, t]));
    const patMap = new Map(snapshot.patterns.map((p) => [p.id, p]));
    const out = new Map<string, Array<{ id: string; isPrimary: boolean; label: string }>>();
    for (const a of snapshot.assignments) {
      const tp = tpMap.get(a.topicPatternId);
      if (!tp) continue;
      const top = topMap.get(tp.topicId);
      const pat = patMap.get(tp.patternId);
      const label = top && pat ? `${top.name} · ${pat.name}` : pat?.name ?? tp.slug;
      const list = out.get(a.questionId) ?? [];
      list.push({ id: tp.id, isPrimary: a.isPrimary, label });
      out.set(a.questionId, list);
    }
    return out;
  }, [snapshot.assignments, snapshot.topicPatterns, snapshot.topics, snapshot.patterns]);

  // Quick prominent company chips strictly from non-zero live companies
  const quickCompanies = useMemo(() => {
    const preferredOrder = [
      "google",
      "amazon",
      "microsoft",
      "meta",
      "adobe",
      "flipkart",
      "goldman-sachs",
      "uber",
      "apple",
      "samsung",
    ];
    const picked: typeof companyDirectory = [];
    for (const slug of preferredOrder) {
      const hit = companyDirectory.find((d) => d.company.slug === slug && d.questionCount > 0);
      if (hit) picked.push(hit);
    }
    for (const entry of companyDirectory) {
      if (picked.length >= 10) break;
      if (entry.questionCount > 0 && !picked.some((p) => p.company.id === entry.company.id)) {
        picked.push(entry);
      }
    }
    return picked;
  }, [companyDirectory]);

  const activeFilterCount =
    selectedCompanyIds.length +
    (platform !== "all" ? 1 : 0) +
    (difficulty !== "all" ? 1 : 0) +
    (topicSlug !== "all" ? 1 : 0) +
    (patternId !== "all" ? 1 : 0) +
    (statusFilter !== "all" ? 1 : 0) +
    (evidenceFilter !== "all" ? 1 : 0) +
    (query.trim().length > 0 ? 1 : 0);

  const clearAllFilters = () => {
    setSelectedCompanyIds([]);
    setQuery("");
    setPlatform("all");
    setDifficulty("all");
    setTopicSlug("all");
    setPatternId("all");
    setStatusFilter("all");
    setEvidenceFilter("all");
    setSortBy("number_asc");
  };

  // Heading & Evidence wording
  const pageTitle =
    selectedCompanies.length === 1
      ? `${selectedCompanies[0].company.name} Interview Practice`
      : selectedCompanies.length === 2
        ? `${selectedCompanies[0].company.name} & ${selectedCompanies[1].company.name} Practice`
        : selectedCompanies.length > 2
          ? `${selectedCompanies.length} Companies Interview Practice`
          : initialCompanyName
            ? `${initialCompanyName} Interview Practice`
            : "Practice DSA Questions";

  const pageDescription =
    selectedCompanies.length === 1
      ? `Questions associated with ${selectedCompanies[0].company.name} across verified platform tags (${summaryStats.verifiedOfficialCount + summaryStats.verifiedReliableCount}) and community-reported interview experiences (${summaryStats.communityCount}).`
      : selectedCompanies.length > 1
        ? `Showing distinct questions associated with any of the ${selectedCompanies.length} selected companies using OR matching.`
        : initialCompanyName
          ? `Explore curated Data Structures and Algorithms problems associated with ${initialCompanyName}${typeof initialCompanyCount === "number" ? ` (${initialCompanyCount} questions)` : ""}.`
          : "Prepare for coding interviews with curated questions from leading technology companies. Choose a company or explore the complete question bank.";

  const handleLaunchSession = () => {
    if (fullFilteredResult.items.length === 0) return;
    const queue = buildPracticeSessionQueue(fullFilteredResult.items, {
      limit: sessionLimit,
      shuffle: sessionShuffle,
      seed: Date.now(),
    });
    setActiveSessionQueue(queue);
    setSessionIdx(0);
    setSessionSeconds(0);
    setSessionConfigOpen(false);
  };

  const openNotesInline = (q: Question) => {
    if (expandedNotesId === q.id) {
      setExpandedNotesId(null);
      return;
    }
    const existing = snapshot.progressByQuestionId[q.id]?.personalNotes ?? "";
    setNotesDraft(existing);
    setExpandedNotesId(q.id);
  };

  if (loadState === "loading") {
    return (
      <div className="space-y-5 pb-12 sm:space-y-6">
        <header className="flex flex-col gap-4 border-b border-[var(--border)] pb-5">
          <div className="min-w-0">
            <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent)] sm:text-xs">
              <Building2 className="h-3.5 w-3.5" />
              <span>Company-Wise Interview Preparation</span>
            </div>
            <h1 className="text-[26px] leading-tight text-[var(--text)] sm:text-4xl">
              {pageTitle}
            </h1>
            <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {pageDescription}
            </p>
          </div>
        </header>
        <DsaLoadingState label="Loading company practice library..." variant="rows" count={6} />
      </div>
    );
  }

  if (loadState === "error") {
    return <DsaErrorState message={loadError} onRetry={retryLoad} />;
  }

  // Active Practice Session View
  if (activeSessionQueue) {
    const current = activeSessionQueue[sessionIdx];
    const prog = current ? snapshot.progressByQuestionId[current.id] : undefined;
    const currentStatus: ProgressStatus = prog?.status ?? "not_started";
    const mins = Math.floor(sessionSeconds / 60);
    const secs = sessionSeconds % 60;
    const timerLabel = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

    return (
      <div className="space-y-5 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <button
            type="button"
            onClick={() => setActiveSessionQueue(null)}
            className="btn-3d btn-3d-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Exit Practice Session</span>
          </button>

          <div className="flex items-center gap-3 font-mono text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1 rounded bg-[var(--surface-2)] px-2.5 py-1 text-[var(--text)]">
              <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
              {timerLabel}
            </span>
            <span>
              Question <strong className="text-[var(--text)]">{sessionIdx + 1}</strong> /{" "}
              {activeSessionQueue.length}
            </span>
          </div>
        </div>

        {/* Session Progress Bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all"
            style={{
              width: `${Math.round(((sessionIdx + 1) / activeSessionQueue.length) * 100)}%`,
            }}
          />
        </div>

        {current ? (
          <div className="surface-panel space-y-5 rounded-[12px] p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {typeof current.questionNumber === "number" ? (
                    <span className="rounded bg-[var(--surface-2)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--text)]">
                      #{current.questionNumber}
                    </span>
                  ) : null}
                  <PlatformBadge platform={current.platform} />
                  <span className="font-mono text-xs text-[var(--text-secondary)]">
                    {formatExternalId(current)}
                  </span>
                  <DifficultyBadge
                    difficulty={current.difficulty}
                    codeforcesRating={current.codeforcesRating}
                  />
                </div>
                <h2 className="font-serif text-2xl text-[var(--text)] sm:text-3xl">
                  {current.title}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <StatusSelect
                  value={currentStatus}
                  locked={isGuest}
                  onLockedClick={() => openAuthPrompt("save question status")}
                  onChange={(nextStatus) => {
                    updateQuestionProgress(current.id, {
                      status: nextStatus,
                      incrementAttempt: nextStatus === "attempted" || nextStatus === "solved",
                    });
                  }}
                />
                <a
                  href={current.canonicalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-3d btn-3d-primary inline-flex min-h-[40px] items-center gap-1.5 px-4 py-2 text-xs"
                >
                  <span>Solve on {current.platform}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {current.learningObjective ? (
              <p className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-4 text-sm leading-relaxed text-[var(--text)]">
                {current.learningObjective}
              </p>
            ) : null}

            {/* Pattern & Company Context */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Topic &amp; Pattern Mapping
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(patternLabelsByQ.get(current.id) ?? []).map((pl) => (
                    <span
                      key={pl.id}
                      className="rounded bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-medium text-[var(--accent)]"
                    >
                      {pl.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Company Associations
                </div>
                {current.companies.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    No verified company associations on record yet.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {current.companies.map((c) => (
                      <span
                        key={c.companyId}
                        title={`${c.evidenceType} (${c.verificationStatus})`}
                        className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-xs text-[var(--text)]"
                      >
                        <Building2 className="h-3 w-3 text-[var(--accent)]" />
                        {c.companyName}
                        <span className="text-[10px] text-[var(--text-secondary)]">
                          {c.verificationStatus === "verified" ? "✓" : "~"}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Session Personal Notes */}
            <div className="space-y-2 border-t border-[var(--border)] pt-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[var(--text)]">
                  Session Notes for this Problem
                </label>
                {isGuest ? (
                  <button
                    type="button"
                    onClick={() => openAuthPrompt("save personal notes")}
                    className="text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    Sign in to save notes
                  </button>
                ) : null}
              </div>
              <textarea
                rows={3}
                disabled={isGuest}
                value={prog?.personalNotes ?? ""}
                onChange={(e) => updateQuestionProgress(current.id, { personalNotes: e.target.value })}
                placeholder={
                  isGuest
                    ? "Sign in to record approach notes and revision takeaways..."
                    : "Record your intuition, pitfalls, or complexity notes..."
                }
                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-sm text-[var(--text)] disabled:opacity-60"
              />
            </div>

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
              <button
                type="button"
                disabled={sessionIdx === 0}
                onClick={() => setSessionIdx((i) => Math.max(0, i - 1))}
                className="btn-3d btn-3d-secondary inline-flex min-h-[40px] items-center gap-1.5 px-4 py-2 text-xs disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              {sessionIdx < activeSessionQueue.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setSessionIdx((i) => i + 1)}
                  className="btn-3d btn-3d-primary inline-flex min-h-[40px] items-center gap-1.5 px-5 py-2 text-xs"
                >
                  <span>Next Problem</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveSessionQueue(null)}
                  className="btn-3d btn-3d-primary inline-flex min-h-[40px] items-center gap-1.5 px-5 py-2 text-xs"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Finish Session</span>
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-12 sm:space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-4 border-b border-[var(--border)] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent)] sm:text-xs">
            <Building2 className="h-3.5 w-3.5" />
            <span>
              Company-Wise Interview Preparation · {companyDirectory.length} Companies in Database
            </span>
          </div>
          <h1 className="text-[26px] leading-tight text-[var(--text)] sm:text-4xl">
            {pageTitle}
          </h1>
          <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {pageDescription}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={totalCount === 0}
            onClick={() => setSessionConfigOpen((v) => !v)}
            className="btn-3d btn-3d-primary inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-xs disabled:opacity-50 sm:text-sm"
          >
            <Play className="h-4 w-4" />
            <span>Start Practice ({totalCount})</span>
          </button>
          <Link
            href="/questions"
            className="btn-3d btn-3d-secondary inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm"
          >
            <span>Question Bank</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Pre-Start Practice Session Panel */}
      {sessionConfigOpen ? (
        <section className="surface-panel animate-editorial-in space-y-4 rounded-[12px] border-[var(--accent)]/50 p-4 sm:p-6">
          <div className="flex items-start justify-between gap-2 border-b border-[var(--border)] pb-3">
            <div>
              <h2 className="font-serif text-xl text-[var(--text)]">
                Configure Practice Session
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Uses only real matching questions from your current filters. Opening external problems does not auto-mark them solved.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSessionConfigOpen(false)}
              aria-label="Close session configurator"
              className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
              <div className="text-[var(--text-secondary)]">Companies</div>
              <div className="mt-0.5 truncate font-semibold text-[var(--text)]">
                {selectedCompanies.length === 0
                  ? "All Companies"
                  : selectedCompanies.map((c) => c.company.name).join(", ")}
              </div>
            </div>
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
              <div className="text-[var(--text-secondary)]">Topic / Pattern</div>
              <div className="mt-0.5 truncate font-semibold text-[var(--text)]">
                {topicSlug === "all" ? "All Topics" : topicSlug}
              </div>
            </div>
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
              <div className="text-[var(--text-secondary)]">Difficulty</div>
              <div className="mt-0.5 font-semibold capitalize text-[var(--text)]">
                {difficulty === "all" ? "All levels" : difficulty}
              </div>
            </div>
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
              <div className="text-[var(--text-secondary)]">Available Pool</div>
              <div className="mt-0.5 font-serif text-lg text-[var(--accent)]">
                {totalCount} questions
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-[var(--text-secondary)]">Session length:</span>
              {([10, 20, 30, "all"] as const).map((len) => (
                <button
                  key={String(len)}
                  type="button"
                  onClick={() => setSessionLimit(len)}
                  className={`min-h-[36px] rounded-[6px] border px-3 py-1 font-medium transition-colors ${
                    sessionLimit === len
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]"
                  }`}
                >
                  {len === "all" ? `All (${totalCount})` : `${len} Questions`}
                </button>
              ))}
              <label className="ml-2 inline-flex cursor-pointer items-center gap-1.5 text-xs text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={sessionShuffle}
                  onChange={(e) => setSessionShuffle(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                <Shuffle className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Randomize order</span>
              </label>
            </div>

            <button
              type="button"
              onClick={handleLaunchSession}
              className="btn-3d btn-3d-primary min-h-[42px] px-5 py-2 text-xs"
            >
              Launch {sessionLimit === "all" ? totalCount : Math.min(sessionLimit, totalCount)}-Question Session
            </button>
          </div>
        </section>
      ) : null}

      {/* Prominent Quick Company Selector Strip (dynamic from live DB) */}
      <section aria-label="Company Selection" className="surface-panel space-y-3 rounded-[12px] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Filter by Company (OR logic when multiple selected)
          </div>
          {selectedCompanyIds.length > 0 ? (
            <button
              type="button"
              onClick={() => setSelectedCompanyIds([])}
              className="text-xs font-medium text-[var(--accent)] hover:underline"
            >
              Reset to All Companies
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCompanyIds([])}
            className={`min-h-[36px] rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              selectedCompanyIds.length === 0
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)]"
            }`}
          >
            All Companies ({snapshot.questions.filter((q) => q.isPublished).length})
          </button>

          {quickCompanies.map((entry) => {
            const active = selectedCompanyIds.includes(entry.company.id);
            return (
              <button
                key={entry.company.id}
                type="button"
                onClick={() => {
                  setSelectedCompanyIds((prev) =>
                    prev.includes(entry.company.id)
                      ? prev.filter((id) => id !== entry.company.id)
                      : [...prev, entry.company.id]
                  );
                }}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)]"
                }`}
              >
                <span>{entry.company.name}</span>
                <span className="font-mono text-[10px] opacity-75">{entry.questionCount}</span>
              </button>
            );
          })}
        </div>

        {/* Search + Full Multi-Filter Bar */}
        <div className="flex flex-col gap-2 border-t border-[var(--border)] pt-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, #IDs, patterns, or any company..."
              className="min-h-[42px] w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] pl-9 pr-8 text-xs text-[var(--text)] placeholder:text-[var(--text-secondary)] sm:text-sm"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text)]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <CompanyMultiSelect
              companies={companyDirectory.map((d) => d.company)}
              selectedIds={selectedCompanyIds}
              onChange={setSelectedCompanyIds}
            />

            <button
              type="button"
              onClick={() => setMobileFilterOpen((v) => !v)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs font-medium text-[var(--text)] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
            </button>
          </div>
        </div>

        {/* Desktop & Mobile Drawer Filters */}
        <div
          className={`${
            mobileFilterOpen ? "grid grid-cols-1 gap-2 sm:grid-cols-2" : "hidden lg:flex lg:flex-wrap lg:items-center lg:gap-2"
          } border-t border-[var(--border)] pt-2.5 text-xs`}
        >
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as "all" | Difficulty)}
            aria-label="Filter by difficulty"
            className="min-h-[38px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs text-[var(--text)]"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as "all" | Platform)}
            aria-label="Filter by platform"
            className="min-h-[38px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs text-[var(--text)]"
          >
            <option value="all">All Platforms</option>
            <option value="leetcode">LeetCode</option>
            <option value="geeksforgeeks">GeeksforGeeks</option>
            <option value="codeforces">Codeforces</option>
          </select>

          <select
            value={topicSlug}
            onChange={(e) => setTopicSlug(e.target.value)}
            aria-label="Filter by topic"
            className="min-h-[38px] max-w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs text-[var(--text)] sm:max-w-[200px]"
          >
            <option value="all">All 9 Main Topics</option>
            {topicOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={patternId}
            onChange={(e) => setPatternId(e.target.value)}
            aria-label="Filter by pattern"
            className="min-h-[38px] max-w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs text-[var(--text)] sm:max-w-[220px]"
          >
            <option value="all">All Patterns ({scopedPatterns.length})</option>
            {scopedPatterns.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | ProgressStatus)}
            aria-label="Filter by progress"
            className="min-h-[38px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs text-[var(--text)]"
          >
            <option value="all">All Status</option>
            <option value="not_started">Not Started</option>
            <option value="attempted">Attempted</option>
            <option value="solved">Solved</option>
            <option value="needs_revision">Needs Revision</option>
          </select>

          <select
            value={evidenceFilter}
            onChange={(e) => setEvidenceFilter(e.target.value as EvidenceFilterMode)}
            aria-label="Filter by company evidence level"
            className="min-h-[38px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs text-[var(--text)]"
          >
            <option value="all">All Evidence Levels</option>
            <option value="verified_official">Verified Official Tag</option>
            <option value="verified_reliable">Reliable Prep Source</option>
            <option value="community">Community Reported</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as PracticeSortMode)}
            aria-label="Sort practice questions"
            className="min-h-[38px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs text-[var(--text)]"
          >
            <option value="number_asc">Sort: GrabDSA #</option>
            <option value="rank">Sort: Relevance</option>
            <option value="difficulty_asc">Sort: Difficulty</option>
            <option value="title_asc">Sort: Title A–Z</option>
            <option value="platform_asc">Sort: Platform</option>
          </select>

          {activeFilterCount > 0 ? (
            <button
              type="button"
              onClick={clearAllFilters}
              className="ml-auto inline-flex min-h-[36px] items-center gap-1 rounded-[6px] px-2.5 py-1 text-xs font-medium text-[var(--accent-secondary)] hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Clear all ({activeFilterCount})</span>
            </button>
          ) : null}
        </div>
      </section>

      {/* Summary Insights Strip */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="surface-panel rounded-[10px] p-3.5">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">
            Matching Questions &amp; Difficulty
          </div>
          <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-serif text-2xl text-[var(--text)]">{summaryStats.totalQuestions}</span>
            <div className="flex gap-2 font-mono text-[11px]">
              <span className="text-[var(--status-solved-fg)]">E: {summaryStats.byDifficulty.easy}</span>
              <span className="text-[var(--status-attempted-fg)]">M: {summaryStats.byDifficulty.medium}</span>
              <span className="text-[var(--status-revision-fg)]">H: {summaryStats.byDifficulty.hard}</span>
            </div>
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-3.5">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">
            Platforms &amp; Evidence Basis
          </div>
          <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
            {summaryStats.platforms.map((p) => (
              <span key={p.platform} className="rounded bg-[var(--surface-2)] px-2 py-0.5 capitalize text-[var(--text)]">
                {p.platform}: {p.count}
              </span>
            ))}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-2 text-[10px] text-[var(--text-secondary)]">
            <span>Verified tags: {summaryStats.verifiedOfficialCount + summaryStats.verifiedReliableCount}</span>
            <span>· Community: {summaryStats.communityCount}</span>
          </div>
        </div>

        <div className="surface-panel rounded-[10px] p-3.5">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">
            Top Relevant Topics &amp; Patterns
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {summaryStats.topTopics.slice(0, 3).map((t) => (
              <button
                key={t.slug}
                type="button"
                onClick={() => setTopicSlug(t.slug)}
                className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[10px] text-[var(--text)] hover:border-[var(--accent)]"
              >
                {t.name} ({t.count})
              </button>
            ))}
            {summaryStats.topPatterns.slice(0, 2).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPatternId(p.id)}
                className="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] text-[var(--accent)] hover:underline"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Practice Question List */}
      {totalCount === 0 ? (
        <div className="surface-panel rounded-[12px] p-8 text-center">
          <Filter className="mx-auto h-7 w-7 text-[var(--text-secondary)]" />
          <h2 className="mt-3 font-serif text-xl text-[var(--text)]">
            No matching questions found
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs text-[var(--text-secondary)] sm:text-sm">
            {selectedCompanies.length > 0
              ? `No questions matched both your selected company association (${selectedCompanies
                  .map((c) => c.company.name)
                  .join(", ")}) and the active topic, difficulty, or evidence filters.`
              : "Try loosening your search query or clearing some filters."}
          </p>
          {activeFilterCount > 0 ? (
            <button
              type="button"
              onClick={clearAllFilters}
              className="btn-3d btn-3d-secondary mt-4 px-4 py-2 text-xs"
            >
              Reset All Filters
            </button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-2.5">
          {pageItems.map((q) => {
            const prog = snapshot.progressByQuestionId[q.id];
            const status: ProgressStatus = isGuest ? "not_started" : (prog?.status ?? "not_started");
            const labels = patternLabelsByQ.get(q.id) ?? [];
            const isCompExpanded = Boolean(expandedCompanyRows[q.id]);
            const visibleCompanies = isCompExpanded ? q.companies : q.companies.slice(0, 3);
            const verifiedLinks = q.companies.filter((c) => c.verificationStatus === "verified").length;
            const communityLinks = q.companies.filter((c) => c.verificationStatus === "community_reported").length;

            return (
              <article
                key={q.id}
                className="surface-panel rounded-[10px] p-3.5 transition-colors hover:border-[var(--accent)]/60 sm:p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {typeof q.questionNumber === "number" ? (
                        <span className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
                          #{q.questionNumber}
                        </span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setDetailQuestion(q)}
                        className="text-left font-serif text-base font-medium leading-snug text-[var(--text)] hover:text-[var(--accent)] sm:text-lg"
                      >
                        {q.title}
                      </button>
                      <a
                        href={q.canonicalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${q.title} on ${q.platform}`}
                        className="inline-flex text-[var(--text-secondary)] hover:text-[var(--accent)]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <PlatformBadge platform={q.platform} />
                      <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                        {formatExternalId(q)}
                      </span>
                      <DifficultyBadge difficulty={q.difficulty} codeforcesRating={q.codeforcesRating} />
                      {verifiedLinks > 0 ? (
                        <span
                          title="Supported by official platform tags or reliable prep-source logs"
                          className="inline-flex items-center gap-1 rounded bg-[var(--status-solved-bg)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--status-solved-fg)]"
                        >
                          <ShieldCheck className="h-3 w-3" />
                          Verified
                        </span>
                      ) : communityLinks > 0 ? (
                        <span
                          title="Reported by community interview experiences"
                          className="inline-flex items-center gap-1 rounded bg-[var(--surface-2)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
                        >
                          <Info className="h-3 w-3" />
                          Community-reported
                        </span>
                      ) : null}
                    </div>

                    {labels.length > 0 ? (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {labels.slice(0, 3).map((l) => (
                          <span
                            key={l.id}
                            className="rounded bg-[var(--surface-2)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                          >
                            {l.label}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    {q.companies.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1">
                        {visibleCompanies.map((c) => (
                          <button
                            key={c.companyId}
                            type="button"
                            onClick={() =>
                              setSelectedCompanyIds((prev) =>
                                prev.includes(c.companyId) ? prev : [...prev, c.companyId]
                              )
                            }
                            title={`${c.companyName} (${c.evidenceType})`}
                            className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[10px] text-[var(--text)] hover:border-[var(--accent)]"
                          >
                            <CompanyLogo name={c.companyName} size="xs" />
                            <span>{c.companyName}</span>
                          </button>
                        ))}
                        {q.companies.length > 3 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedCompanyRows((prev) => ({
                                ...prev,
                                [q.id]: !isCompExpanded,
                              }))
                            }
                            className="px-1 text-[10px] font-medium text-[var(--accent)] hover:underline"
                          >
                            {isCompExpanded ? "Show less" : `+${q.companies.length - 3} more`}
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5 sm:shrink-0 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <StatusSelect
                      value={status}
                      locked={isGuest}
                      onLockedClick={() => openAuthPrompt("update problem progress")}
                      onChange={(nextStatus) => {
                        updateQuestionProgress(q.id, {
                          status: nextStatus,
                          incrementAttempt: nextStatus === "attempted" || nextStatus === "solved",
                        });
                      }}
                    />

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          isGuest ? openAuthPrompt("save personal notes") : openNotesInline(q)
                        }
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs text-[var(--text)] hover:border-[var(--accent)]"
                      >
                        <FileText className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span>Notes</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDetailQuestion(q)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs text-[var(--text)] hover:border-[var(--accent)]"
                      >
                        <span>Details</span>
                      </button>
                    </div>
                  </div>
                </div>

                {expandedNotesId === q.id ? (
                  <div className="mt-3 space-y-2 border-t border-[var(--border)] pt-3">
                    <textarea
                      rows={3}
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Write personal observations or approach reminders..."
                      className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-2.5 text-xs text-[var(--text)]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedNotesId(null)}
                        className="btn-3d btn-3d-secondary px-3 py-1.5 text-xs"
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateQuestionProgress(q.id, { personalNotes: notesDraft });
                          setExpandedNotesId(null);
                        }}
                        className="btn-3d btn-3d-primary px-3 py-1.5 text-xs"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}

          {totalPages > 1 ? (
            <div className="flex items-center justify-between pt-2 text-xs text-[var(--text-secondary)]">
              <span>
                Page {safePage} of {totalPages} ({totalCount} matching questions)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1 disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      <QuestionDetailModal
        question={detailQuestion}
        patternLabels={detailQuestion ? (patternLabelsByQ.get(detailQuestion.id) ?? []) : []}
        onClose={() => setDetailQuestion(null)}
      />
    </div>
  );
}
