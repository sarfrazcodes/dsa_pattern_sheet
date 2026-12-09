"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  RotateCcw,
  Search,
  Target,
  X,
} from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { filterAndRankQuestions } from "@/lib/curriculum/enrichQuestions";
import {
  calculateGlobalProgress,
  calculateRecognitionStats,
  calculateTopicProgress,
} from "@/domain/progress";
import {
  calculateActivitySummary,
  calculateProfileOverview,
} from "@/domain/profileMetrics";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { LearningMapLazy } from "@/components/three/LearningMapLazy";
import { DsaErrorState, DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function DashboardPage() {
  const { snapshot, loadState, loadError, retryLoad } = useDsa();
  const router = useRouter();
  const [questionSearch, setQuestionSearch] = useState("");
  const overview = useMemo(() => calculateProfileOverview(snapshot), [snapshot]);

  const sharedCrossTopicCount = useMemo(() => {
    const tpToTopic = new Map(snapshot.topicPatterns.map((tp) => [tp.id, tp.topicId]));
    const topicsByQ = new Map<string, Set<string>>();
    for (const a of snapshot.assignments) {
      const tid = tpToTopic.get(a.topicPatternId);
      if (!tid) continue;
      const set = topicsByQ.get(a.questionId) ?? new Set<string>();
      set.add(tid);
      topicsByQ.set(a.questionId, set);
    }
    let multi = 0;
    for (const set of topicsByQ.values()) {
      if (set.size > 1) multi++;
    }
    return multi;
  }, [snapshot.topicPatterns, snapshot.assignments]);

  const quickSearchResults = useMemo(() => {
    const trimmed = questionSearch.trim();
    if (!trimmed) return { items: [], totalCount: 0 };
    return filterAndRankQuestions({
      questions: snapshot.questions,
      topics: snapshot.topics,
      patterns: snapshot.patterns,
      topicPatterns: snapshot.topicPatterns,
      assignments: snapshot.assignments,
      companies: snapshot.companies,
      progressByQuestionId: snapshot.progressByQuestionId,
      filters: {
        query: trimmed,
        sort: "rank",
        page: 1,
        pageSize: 6,
      },
    });
  }, [questionSearch, snapshot]);

  const localTimeZone = useMemo(
    () =>
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : undefined,
    []
  );

  const activity = useMemo(
    () => calculateActivitySummary(snapshot, { timeZone: localTimeZone }),
    [snapshot, localTimeZone]
  );

  const weeklyActivity = useMemo(() => {
    const last7 = activity.heatmapDays.slice(-7);
    const maxCount = Math.max(1, ...last7.map((d) => d.totalActivity));
    return last7.map((day, idx) => {
      const labelDate = new Date(`${day.date}T12:00:00Z`);
      const label = Number.isNaN(labelDate.getTime())
        ? day.date.slice(5)
        : labelDate.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
      return {
        date: day.date,
        label: idx === last7.length - 1 ? "Today" : label,
        count: day.totalActivity,
        solvedCount: day.solvedCount,
        recognitionCount: day.recognitionCount,
        heightPct: Math.round((day.totalActivity / maxCount) * 100),
      };
    });
  }, [activity.heatmapDays]);

  if (loadState === "loading") {
    return <DsaLoadingState label="Loading your DSA progress dashboard..." variant="cards" count={4} />;
  }

  if (loadState === "error") {
    return <DsaErrorState message={loadError} onRetry={retryLoad} />;
  }

  const globalStats = calculateGlobalProgress(
    snapshot.questions,
    snapshot.progressByQuestionId
  );

  const recognitionStats = calculateRecognitionStats(
    snapshot.recognitionAttempts,
    snapshot.topicPatterns,
    snapshot.topics,
    snapshot.patterns
  );

  const patternsPractised = overview.patternsPractised;

  const topicsExplored = snapshot.topics.filter((t) => {
    const s = calculateTopicProgress(
      t.id,
      snapshot.topicPatterns,
      snapshot.assignments,
      snapshot.questions,
      snapshot.progressByQuestionId
    );
    return s.solved + s.attempted + s.needsRevision > 0;
  }).length;

  const revisionQueue = snapshot.questions.filter((q) => {
    const prog = snapshot.progressByQuestionId[q.id];
    return prog?.status === "needs_revision" || Boolean(prog?.revisionDueAt);
  });

  const recentlySolved = snapshot.questions
    .filter((q) => snapshot.progressByQuestionId[q.id]?.status === "solved")
    .sort((a, b) => {
      const pa = snapshot.progressByQuestionId[a.id];
      const pb = snapshot.progressByQuestionId[b.id];
      const da = pa?.solvedAt ?? pa?.updatedAt ?? "";
      const db = pb?.solvedAt ?? pb?.updatedAt ?? "";
      return db.localeCompare(da);
    })
    .slice(0, 5);

  const nextSuggested = snapshot.questions.find(
    (q) => (snapshot.progressByQuestionId[q.id]?.status ?? "not_started") === "not_started"
  );

  const journeyTopics = snapshot.topics
    .filter((t) => snapshot.topicPatterns.some((tp) => tp.topicId === t.id))
    .slice(0, 6)
    .map((t) => ({
      topic: t,
      stats: calculateTopicProgress(
        t.id,
        snapshot.topicPatterns,
        snapshot.assignments,
        snapshot.questions,
        snapshot.progressByQuestionId
      ),
    }));

  return (
    <div className="space-y-5 pb-8 sm:space-y-8 sm:pb-12">
      <header className="grid grid-cols-1 gap-4 border-b border-[var(--border)] pb-4 sm:gap-6 sm:pb-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[11px] text-[var(--accent)] sm:text-xs">Study Workspace</p>
            <Link
              href="/profile"
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)] lg:hidden"
            >
              {overview.patternsMastered} mastered · Profile
            </Link>
          </div>
          <h1 className="mt-1 text-[26px] leading-tight text-[var(--text)] sm:text-4xl">
            Welcome back to your DSA lab
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)] sm:mt-1.5 sm:text-base">
            Focus:{" "}
            <strong className="font-semibold text-[var(--text)]">
              {revisionQueue.length} revision {revisionQueue.length === 1 ? "item" : "items"}
            </strong>{" "}
            and 1 pattern-recognition round.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 lg:col-span-5 lg:justify-end">
          <Link
            href="/pattern-recognition"
            className="btn-3d btn-3d-primary min-h-[44px] px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <Compass className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
            <span className="truncate">Start Recognition</span>
          </Link>
          <Link
            href="/topics"
            className="btn-3d btn-3d-secondary min-h-[44px] px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <span className="truncate">Explore Topics</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
          <Link
            href="/profile"
            className="btn-3d btn-3d-secondary hidden min-h-[44px] px-4 py-2.5 text-sm lg:inline-flex"
          >
            <span>Profile ({overview.patternsMastered} mastered)</span>
          </Link>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
        <div className="surface-panel grid grid-cols-2 gap-3 rounded-[12px] p-3.5 sm:gap-4 sm:p-6 lg:col-span-8 xl:grid-cols-4">
          <div className="flex items-center gap-2.5 rounded-[8px] bg-[var(--surface-2)]/50 p-2.5 sm:gap-4 sm:bg-transparent sm:p-0">
            <div className="shrink-0 sm:hidden">
              <ProgressRing
                percent={globalStats.completionPercent}
                size={46}
                strokeWidth={4}
                color="var(--accent)"
                label={`${globalStats.completionPercent}%`}
              />
            </div>
            <div className="hidden shrink-0 sm:block">
              <ProgressRing
                percent={globalStats.completionPercent}
                color="var(--accent)"
                label={`${globalStats.solved}/${globalStats.total}`}
              />
            </div>
            <div className="min-w-0">
              <div className="font-serif text-lg leading-tight text-[var(--text)] sm:hidden">
                {globalStats.solved}
                <span className="font-mono text-[11px] font-normal text-[var(--text-secondary)]">
                  /{globalStats.total}
                </span>
              </div>
              <div className="truncate text-[11px] font-semibold text-[var(--text)] sm:text-xs">
                Questions Solved
              </div>
              <div className="hidden text-xs text-[var(--text-secondary)] sm:block">
                {globalStats.completionPercent}% of {globalStats.total} unique
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-[8px] bg-[var(--surface-2)]/50 p-2.5 sm:gap-4 sm:bg-transparent sm:p-0">
            <div className="shrink-0 sm:hidden">
              <ProgressRing
                percent={Math.round(
                  (patternsPractised / Math.max(1, snapshot.topicPatterns.length)) * 100
                )}
                size={46}
                strokeWidth={4}
                color="var(--accent)"
                label={`${patternsPractised}`}
              />
            </div>
            <div className="hidden shrink-0 sm:block">
              <ProgressRing
                percent={Math.round(
                  (patternsPractised / Math.max(1, snapshot.topicPatterns.length)) * 100
                )}
                color="var(--accent)"
                label={`${patternsPractised}/${snapshot.topicPatterns.length}`}
              />
            </div>
            <div className="min-w-0">
              <div className="font-serif text-lg leading-tight text-[var(--text)] sm:hidden">
                {patternsPractised}
                <span className="font-mono text-[11px] font-normal text-[var(--text-secondary)]">
                  /{snapshot.topicPatterns.length}
                </span>
              </div>
              <div className="truncate text-[11px] font-semibold text-[var(--text)] sm:text-xs">
                Patterns Practised
              </div>
              <div className="hidden text-xs text-[var(--text-secondary)] sm:block">
                Active guides
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-[8px] bg-[var(--surface-2)]/50 p-2.5 sm:gap-4 sm:bg-transparent sm:p-0">
            <div className="shrink-0 sm:hidden">
              <ProgressRing
                percent={Math.round((topicsExplored / Math.max(1, snapshot.topics.length)) * 100)}
                size={46}
                strokeWidth={4}
                color="var(--accent-secondary)"
                label={`${topicsExplored}`}
              />
            </div>
            <div className="hidden shrink-0 sm:block">
              <ProgressRing
                percent={Math.round((topicsExplored / Math.max(1, snapshot.topics.length)) * 100)}
                color="var(--accent-secondary)"
                label={`${topicsExplored}/${snapshot.topics.length}`}
              />
            </div>
            <div className="min-w-0">
              <div className="font-serif text-lg leading-tight text-[var(--text)] sm:hidden">
                {topicsExplored}
                <span className="font-mono text-[11px] font-normal text-[var(--text-secondary)]">
                  /{snapshot.topics.length}
                </span>
              </div>
              <div className="truncate text-[11px] font-semibold text-[var(--text)] sm:text-xs">
                Topics Explored
              </div>
              <div className="hidden text-xs text-[var(--text-secondary)] sm:block">
                Across {snapshot.topics.length} domains
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-[8px] bg-[var(--surface-2)]/50 p-2.5 sm:gap-4 sm:bg-transparent sm:p-0">
            <div className="shrink-0 sm:hidden">
              <ProgressRing
                percent={recognitionStats.accuracyPercent}
                size={46}
                strokeWidth={4}
                color="var(--text)"
                label={`${recognitionStats.accuracyPercent}%`}
              />
            </div>
            <div className="hidden shrink-0 sm:block">
              <ProgressRing
                percent={recognitionStats.accuracyPercent}
                color="var(--text)"
                label={`${recognitionStats.accuracyPercent}%`}
              />
            </div>
            <div className="min-w-0">
              <div className="font-serif text-lg leading-tight text-[var(--text)] sm:hidden">
                {recognitionStats.accuracyPercent}%
              </div>
              <div className="truncate text-[11px] font-semibold text-[var(--text)] sm:text-xs">
                Recognition
              </div>
              <div className="hidden text-xs text-[var(--text-secondary)] sm:block">
                {revisionQueue.length} need revision
              </div>
            </div>
          </div>
        </div>

        <div className="surface-panel rounded-[12px] p-4 sm:p-6 lg:col-span-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[var(--text)] sm:text-base">
              Last 7 Days Activity
            </h2>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              {activity.weeklyActivityCount} this week · {activity.currentStreakDays}d streak
            </span>
          </div>
          <div className="mt-3 flex h-16 items-end justify-between gap-2 sm:mt-4 sm:h-20">
            {weeklyActivity.map((day) => (
              <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex h-11 w-full items-end rounded bg-[var(--surface-2)] p-0.5 sm:h-14">
                  <div
                    className="w-full rounded-sm bg-[var(--accent)] transition-all duration-300"
                    style={{ height: `${Math.max(day.count > 0 ? 18 : 4, day.heightPct)}%` }}
                    title={`${day.date} (${day.label}): ${day.solvedCount} solved · ${day.recognitionCount} recognition`}
                  />
                </div>
                <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="surface-panel rounded-[12px] p-3.5 sm:p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = questionSearch.trim();
            router.push(q ? `/questions?q=${encodeURIComponent(q)}` : "/questions");
          }}
          className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"
        >
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="search"
              aria-label="Search questions from dashboard"
              value={questionSearch}
              onChange={(e) => setQuestionSearch(e.target.value)}
              placeholder={`Search all ${globalStats.total} unique problems by title, #ID, GFG slug, pattern, or company...`}
              className="min-h-[42px] w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] pl-9 pr-8 text-sm text-[var(--text)] placeholder-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
            />
            {questionSearch ? (
              <button
                type="button"
                onClick={() => setQuestionSearch("")}
                aria-label="Clear dashboard question search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-secondary)] hover:text-[var(--text)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
          <button
            type="submit"
            className="btn-3d btn-3d-primary min-h-[42px] shrink-0 px-4 py-2 text-xs sm:text-sm"
          >
            <span>
              {questionSearch.trim()
                ? `Search (${quickSearchResults.totalCount})`
                : `Open Question Bank (${globalStats.total})`}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        {questionSearch.trim() ? (
          <div className="mt-2.5 divide-y divide-[var(--border)] rounded-[8px] border border-[var(--border)] bg-[var(--surface)]">
            {quickSearchResults.items.length === 0 ? (
              <div className="px-3.5 py-3 text-xs text-[var(--text-secondary)]">
                No matching questions found for &ldquo;{questionSearch.trim()}&rdquo;.
              </div>
            ) : (
              quickSearchResults.items.map((q) => (
                <div
                  key={q.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs hover:bg-[var(--surface-2)]/60"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/questions?q=${encodeURIComponent(q.platformProblemId)}`}
                      className="inline-flex max-w-full items-center gap-1.5 font-medium text-[var(--text)] hover:text-[var(--accent)]"
                    >
                      {q.questionNumber ? (
                        <span className="shrink-0 font-mono text-[11px] text-[var(--accent)]">
                          #{q.questionNumber}
                        </span>
                      ) : null}
                      <span className="truncate">{q.title}</span>
                    </Link>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
                      <span>{q.platform}</span>
                      <span>·</span>
                      <span>{q.difficulty}</span>
                      {q.companies.length > 0 ? (
                        <>
                          <span>·</span>
                          <span>
                            {q.companies
                              .slice(0, 2)
                              .map((c) => c.companyName)
                              .join(", ")}
                          </span>
                        </>
                      ) : null}
                    </div>
                  </div>
                  <a
                    href={q.canonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1 text-[11px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                  >
                    <span>Solve</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))
            )}
          </div>
        ) : null}
      </section>

      <section className="surface-panel rounded-[12px] p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 sm:mb-4">
          <div>
            <h2 className="text-lg text-[var(--text)] sm:text-xl">Learning Journey</h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Topic totals count each topic&apos;s problems ({sharedCrossTopicCount} shared across
              multiple topics; {globalStats.total} unique problems total).
            </p>
          </div>
          <Link href="/topics" className="text-xs font-semibold text-[var(--accent)] hover:underline">
            View all {snapshot.topics.length} topics →
          </Link>
        </div>
        <div className="space-y-2 sm:grid sm:grid-cols-2 sm:gap-3 sm:space-y-0 lg:grid-cols-6">
          {journeyTopics.map(({ topic, stats }) => (
            <Link
              key={topic.id}
              href={`/topics/${topic.slug}`}
              className="card-interactive block rounded-[8px] bg-[var(--surface-2)]/60 p-3 sm:p-3.5"
            >
              <div className="flex items-center justify-between gap-2 sm:block">
                <div className="truncate text-sm font-semibold text-[var(--text)]">
                  {topic.name}
                </div>
                <div className="shrink-0 font-mono text-xs text-[var(--text-secondary)] sm:mt-1">
                  {stats.solved}/{stats.total}
                  <span className="ml-1.5 sm:hidden">({stats.completionPercent}%)</span>
                  <span className="hidden sm:inline"> solved</span>
                </div>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)] sm:mt-2">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                  style={{ width: `${stats.completionPercent}%` }}
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
        <div className="space-y-5 sm:space-y-6 lg:col-span-7">
          {nextSuggested ? (
            <div className="surface-panel rounded-[12px] p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)]">
                  <Target className="h-3.5 w-3.5" />
                  <span>Recommended Next Step</span>
                </span>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  {nextSuggested.platform === "leetcode" ? "LeetCode" : "Codeforces"} ·{" "}
                  {nextSuggested.difficulty} · #{nextSuggested.platformProblemId}
                </span>
              </div>
              <h2 className="mt-1.5 text-xl text-[var(--text)] sm:mt-2 sm:text-2xl">
                {nextSuggested.title}
              </h2>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:mt-1.5 sm:line-clamp-none sm:text-sm">
                {nextSuggested.learningObjective}
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2.5 sm:mt-4">
                <a
                  href={nextSuggested.canonicalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-3d btn-3d-primary min-h-[42px] flex-1 px-4 py-2 text-xs sm:flex-initial"
                >
                  Continue →
                </a>
                <Link
                  href="/questions"
                  className="btn-3d btn-3d-secondary min-h-[42px] flex-1 px-4 py-2 text-xs sm:flex-initial"
                >
                  Question Bank
                </Link>
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="surface-panel rounded-[12px] p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" />
                <span>Recently Solved</span>
              </div>
              {recentlySolved.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">No solved questions yet.</p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {recentlySolved.map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between border-b border-[var(--border)] pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="truncate pr-2 font-medium text-[var(--text)]">{q.title}</span>
                      <span className="shrink-0 font-mono text-[var(--text-secondary)]">
                        #{q.platformProblemId}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="surface-panel rounded-[12px] p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                  <Clock className="h-4 w-4 text-[var(--accent-secondary)]" />
                  <span>Needs Revision</span>
                </span>
                <Link
                  href="/revision"
                  className="text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  View all →
                </Link>
              </div>
              {revisionQueue.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">
                  No questions in revision queue.
                </p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {revisionQueue.slice(0, 5).map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between border-b border-[var(--border)] pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="truncate pr-2 font-medium text-[var(--text)]">{q.title}</span>
                      <Link
                        href="/revision"
                        className="shrink-0 text-[var(--accent-secondary)] hover:underline"
                      >
                        Review
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <aside className="space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg text-[var(--text)]">Learning Map Preview</h2>
            <Link
              href="/revision"
              className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text)]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{revisionQueue.length} due</span>
            </Link>
          </div>
          <LearningMapLazy compact heightClass="h-[320px]" />
        </aside>
      </div>
    </div>
  );
}
