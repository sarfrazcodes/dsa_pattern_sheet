"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { calculateTopicProgress } from "@/domain/progress";
import type { TopicCategory } from "@/domain/types";
import { ProgressBar } from "@/components/ui/Badges";
import { TopicIllustration } from "./TopicIllustration";

type SortMode = "order" | "patterns" | "questions" | "name";

export function TopicsDirectoryClient() {
  const { snapshot } = useDsa();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | TopicCategory>("all");
  const [sortBy, setSortBy] = useState<SortMode>("order");

  const enrichedTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snapshot.topics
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
          snapshot.topicPatterns,
          snapshot.assignments,
          snapshot.questions,
          snapshot.progressByQuestionId
        );
        const topicPatternNames = snapshot.topicPatterns
          .filter((tp) => tp.topicId === topic.id)
          .map((tp) => snapshot.patterns.find((p) => p.id === tp.patternId)?.name)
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
  }, [snapshot, search, categoryFilter, sortBy]);

  const dsList = enrichedTopics.filter((item) => item.topic.category === "data_structure");
  const algoList = enrichedTopics.filter((item) => item.topic.category === "algorithm");

  return (
    <div className="space-y-12">
      {/* Search, Category Filter & Sort Toolbar */}
      <div className="surface-panel flex flex-wrap items-center gap-3 rounded-[10px] p-3.5">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter topics by name or concept..."
            className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] py-2 pl-9 pr-3 text-sm text-[var(--text)] placeholder-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-1 text-xs">
          {(
            [
              { id: "all", label: "All Domains" },
              { id: "data_structure", label: "Data Structures" },
              { id: "algorithm", label: "Algorithms" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`rounded-[6px] px-3 py-1.5 font-medium transition-colors ${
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
          className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs font-medium text-[var(--text)]"
        >
          <option value="order">Sort: Curriculum Order</option>
          <option value="patterns">Sort: Most Patterns</option>
          <option value="questions">Sort: Most Questions</option>
          <option value="name">Sort: Name (A–Z)</option>
        </select>
      </div>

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

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {dsList.map(({ topic, stats, patternCount, topicPatternNames }) => (
              <Link
                key={topic.id}
                href={`/topics/${topic.slug}`}
                className="card-interactive group flex flex-col justify-between rounded-[10px] p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <TopicIllustration slug={topic.slug} category={topic.category} />
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {patternCount} {patternCount === 1 ? "pattern" : "patterns"}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <h3 className="text-xl text-[var(--text)] group-hover:text-[var(--accent)]">
                      {topic.name}
                    </h3>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {topic.summary}
                  </p>

                  {topicPatternNames.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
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
              </Link>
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
                className="group flex flex-col justify-between gap-4 px-6 py-4.5 transition-colors hover:bg-[var(--surface-2)]/60 lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="hidden sm:block">
                    <TopicIllustration slug={topic.slug} category={topic.category} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-lg text-[var(--text)] group-hover:text-[var(--accent)]">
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
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{topic.summary}</p>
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
    </div>
  );
}
