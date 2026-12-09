"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { buildNineMainCurriculumGroups } from "@/domain/curriculumHierarchy";
import { calculateTopicProgress } from "@/domain/progress";
import type { TopicCategory } from "@/domain/types";
import type { PublicCurriculumData } from "@/lib/supabase/serverCurriculum";
import { ProgressBar } from "@/components/ui/Badges";
import { DsaErrorState, DsaLoadingState } from "@/components/ui/DsaLoadingState";
import { ExpandableText } from "@/components/ui/ExpandableText";
import { TopicIllustration } from "./TopicIllustration";

type SortMode = "order" | "patterns" | "questions" | "name";

export function TopicsDirectoryClient({
  initialCurriculum,
}: {
  initialCurriculum?: PublicCurriculumData;
} = {}) {
  const { snapshot, loadState, loadError, retryLoad, isHydrated } = useDsa();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | TopicCategory>("all");
  const [sortBy, setSortBy] = useState<SortMode>("order");

  const useInitial = Boolean(initialCurriculum && (!isHydrated || loadState !== "success"));
  const activeTopics = useInitial ? initialCurriculum!.topics : snapshot.topics;
  const activePatterns = useInitial ? initialCurriculum!.patterns : snapshot.patterns;
  const activeTopicPatterns = useInitial
    ? initialCurriculum!.topicPatterns
    : snapshot.topicPatterns;
  const activeAssignments = useInitial
    ? initialCurriculum!.assignments
    : snapshot.assignments;
  const activeQuestions = useInitial
    ? initialCurriculum!.questions
    : snapshot.questions;

  const nineGroups = useMemo(
    () =>
      buildNineMainCurriculumGroups({
        topics: activeTopics,
        patterns: activePatterns,
        topicPatterns: activeTopicPatterns,
        assignments: activeAssignments,
        questions: activeQuestions,
        progressByQuestionId: snapshot.progressByQuestionId,
      }),
    [activeTopics, activePatterns, activeTopicPatterns, activeAssignments, activeQuestions, snapshot.progressByQuestionId]
  );

  const enrichedTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeTopics
      .filter((t) => {
        if (categoryFilter !== "all" && t.category !== categoryFilter) return false;
        if (q && !t.name.toLowerCase().includes(q) && !t.summary.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .map((topic) => {
        const stats = calculateTopicProgress(
          topic.id,
          activeTopicPatterns,
          activeAssignments,
          activeQuestions,
          snapshot.progressByQuestionId
        );
        const topicPatternNames = activeTopicPatterns
          .filter((tp) => tp.topicId === topic.id)
          .sort((a, b) => a.displayOrder - b.displayOrder)
          .map((tp) => activePatterns.find((p) => p.id === tp.patternId)?.name)
          .filter((n): n is string => Boolean(n));
        return {
          topic,
          stats,
          patternCount: topicPatternNames.length,
          topicPatternNames,
        };
      })
      .sort((a, b) => {
        if (sortBy === "patterns") return b.patternCount - a.patternCount;
        if (sortBy === "questions") return b.stats.total - a.stats.total;
        if (sortBy === "name") return a.topic.name.localeCompare(b.topic.name);
        return a.topic.displayOrder - b.topic.displayOrder;
      });
  }, [activeTopics, activePatterns, activeTopicPatterns, activeAssignments, activeQuestions, snapshot.progressByQuestionId, search, categoryFilter, sortBy]);

  if (loadState === "loading" && !initialCurriculum) {
    return <DsaLoadingState label="Preparing pattern library..." variant="cards" count={9} />;
  }

  if (loadState === "error") {
    return <DsaErrorState message={loadError} onRetry={retryLoad} />;
  }

  const showNineMainAreas =
    categoryFilter === "all" && sortBy === "order" && search.trim() === "";

  const dsList = enrichedTopics.filter((item) => item.topic.category === "data_structure");
  const algoList = enrichedTopics.filter((item) => item.topic.category === "algorithm");

  return (
    <div className="space-y-7 sm:space-y-12">
      {/* Search, Category Filter & Sort Toolbar */}
      <div className="surface-panel flex flex-col gap-2.5 rounded-[10px] p-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 sm:p-3.5">
        <div className="relative w-full sm:min-w-[220px] sm:flex-1">
          <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[var(--text-secondary)] sm:top-2.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter topics by name or concept..."
            className="min-h-[44px] w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] py-2 pl-9 pr-3 text-sm text-[var(--text)] placeholder-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none sm:min-h-0"
          />
        </div>

        <div className="grid grid-cols-3 items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-1 text-xs sm:flex">
          {(
            [
              { id: "all", label: "All" },
              { id: "data_structure", label: "Structures" },
              { id: "algorithm", label: "Algorithms" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`min-h-[38px] rounded-[6px] px-2 py-1.5 text-center font-medium transition-colors sm:min-h-0 sm:px-3 ${
                categoryFilter === tab.id
                  ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Sort topics"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortMode)}
          className="min-h-[44px] w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs font-medium text-[var(--text)] sm:min-h-0 sm:w-auto"
        >
          <option value="order">Sort: Curriculum Order</option>
          <option value="patterns">Sort: Most Patterns</option>
          <option value="questions">Sort: Most Questions</option>
          <option value="name">Sort: Name (A–Z)</option>
        </select>
      </div>

      {showNineMainAreas ? (
        <section className="space-y-4 sm:space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-3">
            <div>
              <h2 className="text-xl text-[var(--text)] sm:text-2xl">Nine-Area Core Curriculum</h2>
              <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
                Structured progression across 8 core data structures &amp; paradigms plus supporting
                algorithms and advanced structures.
              </p>
            </div>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              9 main learning areas
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
            {nineGroups
              .filter((g) => g.def.isCoreTopic)
              .map((group) => (
                <div
                  key={group.def.slug}
                  className="card-interactive relative flex min-w-0 flex-col justify-between rounded-[10px] p-4 sm:p-6"
                >
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <TopicIllustration
                        slug={group.def.primaryTopicSlug ?? group.def.slug}
                        category={group.topics[0]?.category ?? "data_structure"}
                      />
                      <span className="font-mono text-xs text-[var(--text-secondary)]">
                        {group.def.numberLabel} · {group.orderedPatterns.length}{" "}
                        {group.orderedPatterns.length === 1 ? "pattern" : "patterns"}
                      </span>
                    </div>

                    <div className="group mt-3 flex items-center justify-between gap-2 sm:mt-4">
                      <h3 className="text-lg text-[var(--text)] group-hover:text-[var(--accent)] sm:text-xl">
                        <Link
                          href={`/topics/${group.def.primaryTopicSlug}`}
                          className="after:absolute after:inset-0 focus:outline-none"
                        >
                          {group.def.numberLabel}. {group.def.name}
                        </Link>
                      </h3>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                    </div>

                    <ExpandableText
                      text={group.def.description}
                      threshold={110}
                      clampClass="line-clamp-2 sm:line-clamp-none"
                      className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:mt-2 sm:text-sm"
                    />

                    {group.orderedPatterns.length > 0 && (
                      <div className="relative z-10 mt-2.5 flex flex-wrap gap-1.5 sm:mt-3">
                        {group.orderedPatterns.map(({ topicSlug, topicPattern, pattern }) => (
                          <Link
                            key={topicPattern.id}
                            href={`/patterns/${topicSlug}/${topicPattern.slug}`}
                            className="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)] transition-opacity hover:opacity-80"
                          >
                            {pattern?.name ?? topicPattern.slug}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-3 sm:mt-5 sm:pt-3.5">
                    <div className="flex items-center justify-between font-mono text-xs text-[var(--text-secondary)]">
                      <span>{group.stats.total} questions</span>
                      <span className="text-[var(--text)]">
                        {group.stats.solved}/{group.stats.total} solved
                      </span>
                    </div>
                    <ProgressBar percent={group.stats.completionPercent} />
                  </div>
                </div>
              ))}
          </div>

          {nineGroups
            .filter((g) => !g.def.isCoreTopic)
            .map((advGroup) => (
              <div key={advGroup.def.slug} className="surface-panel rounded-[10px] p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-3.5 sm:gap-4 sm:pb-4">
                  <div>
                    <div className="font-mono text-xs text-[var(--accent)]">
                      {advGroup.def.numberLabel} · Supporting Topics &amp; Specialized Structures
                    </div>
                    <h3 className="mt-1 text-xl text-[var(--text)] sm:text-2xl">
                      {advGroup.def.numberLabel}. {advGroup.def.name}
                    </h3>
                    <p className="mt-1 max-w-3xl text-xs text-[var(--text-secondary)] sm:text-sm">
                      {advGroup.def.description}
                    </p>
                  </div>
                  <div className="w-full space-y-1.5 sm:w-auto sm:min-w-[180px]">
                    <div className="flex items-center justify-between font-mono text-xs text-[var(--text-secondary)]">
                      <span>{advGroup.topics.length} supporting topics</span>
                      <span className="text-[var(--text)]">
                        {advGroup.stats.solved}/{advGroup.stats.total} solved
                      </span>
                    </div>
                    <ProgressBar percent={advGroup.stats.completionPercent} />
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {advGroup.topics.map((topic) => {
                    const stats = calculateTopicProgress(
                      topic.id,
                      activeTopicPatterns,
                      activeAssignments,
                      activeQuestions,
                      snapshot.progressByQuestionId
                    );
                    return (
                      <Link
                        key={topic.id}
                        href={`/topics/${topic.slug}`}
                        className="group flex items-center justify-between gap-3 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)]/50 px-4 py-3 transition-colors hover:border-[var(--accent)]"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-[var(--text)] group-hover:text-[var(--accent)]">
                            {topic.name}
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                            {stats.solved}/{stats.total} solved
                          </div>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)] group-hover:text-[var(--accent)]" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
        </section>
      ) : (
        <>
          {enrichedTopics.length === 0 ? (
            <div className="surface-panel rounded-[10px] border-dashed p-10 text-center text-sm text-[var(--text-secondary)]">
              No topics match &ldquo;{search}&rdquo;.
            </div>
          ) : null}

          {/* A. Data Structures */}
          {dsList.length > 0 ? (
            <section className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-3">
                <div>
                  <h2 className="text-2xl text-[var(--text)]">Data Structures</h2>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Foundational memory structures and their associated problem-solving patterns.
                  </p>
                </div>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  {dsList.length} domains
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
                {dsList.map(({ topic, stats, patternCount, topicPatternNames }) => (
                  <div
                    key={topic.id}
                    className="card-interactive group relative flex min-w-0 flex-col justify-between rounded-[10px] p-4 sm:p-6"
                  >
                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <TopicIllustration slug={topic.slug} category={topic.category} />
                        <span className="font-mono text-xs text-[var(--text-secondary)]">
                          {patternCount} {patternCount === 1 ? "pattern" : "patterns"}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 sm:mt-4">
                        <h3 className="text-lg text-[var(--text)] group-hover:text-[var(--accent)] sm:text-xl">
                          <Link
                            href={`/topics/${topic.slug}`}
                            className="after:absolute after:inset-0 focus:outline-none"
                          >
                            {topic.name}
                          </Link>
                        </h3>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                      </div>

                      <ExpandableText
                        text={topic.summary}
                        threshold={110}
                        clampClass="line-clamp-2 sm:line-clamp-none"
                        className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:mt-2 sm:text-sm"
                      />

                      {topicPatternNames.length > 0 ? (
                        <div className="relative z-10 mt-3 flex flex-wrap gap-1.5">
                          {topicPatternNames.map((name) => (
                            <span
                              key={name}
                              className="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)]"
                            >
                              {name}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-5 space-y-2 border-t border-[var(--border)] pt-3.5">
                      <div className="flex items-center justify-between font-mono text-xs text-[var(--text-secondary)]">
                        <span>{stats.total} questions</span>
                        <span className="text-[var(--text)]">
                          {stats.solved}/{stats.total} solved
                        </span>
                      </div>
                      <ProgressBar percent={stats.completionPercent} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* B. Algorithms */}
          {algoList.length > 0 ? (
            <section className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-3">
                <div>
                  <h2 className="text-2xl text-[var(--text)]">
                    Algorithms &amp; Problem-Solving Paradigms
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Decision frameworks for searching, optimization, recursion, and state transitions.
                  </p>
                </div>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  {algoList.length} domains
                </span>
              </div>

              <div className="surface-panel divide-y divide-[var(--border)] rounded-[10px]">
                {algoList.map(({ topic, stats, patternCount, topicPatternNames }) => (
                  <Link
                    key={topic.id}
                    href={`/topics/${topic.slug}`}
                    className="group flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--surface-2)]/60 sm:px-6 sm:py-4.5 lg:flex-row lg:items-center lg:gap-4"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <div className="hidden sm:block">
                        <TopicIllustration slug={topic.slug} category={topic.category} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base text-[var(--text)] group-hover:text-[var(--accent)] sm:text-lg">
                            {topic.name}
                          </h3>
                          <span className="rounded bg-[var(--accent-secondary-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent-secondary)]">
                            {patternCount} {patternCount === 1 ? "pattern" : "patterns"}
                          </span>
                          {topicPatternNames.map((name) => (
                            <span
                              key={name}
                              className="rounded bg-[var(--surface-2)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                            >
                              {name}
                            </span>
                          ))}
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)] sm:line-clamp-none sm:text-sm">
                          {topic.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-5 lg:w-64">
                      <div className="flex-1">
                        <ProgressBar
                          percent={stats.completionPercent}
                          label={`${stats.solved}/${stats.total} solved`}
                        />
                      </div>
                      <ArrowRight className="h-4 w-4 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
