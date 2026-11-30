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
      <div className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[#E3E1D8] bg-white p-3.5 shadow-[0_1px_2px_rgba(32,41,34,0.04)]">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#68716A]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter topics by name or concept..."
            className="w-full rounded-[8px] border border-[#E3E1D8] bg-[#F4F3EE] py-2 pl-9 pr-3 text-sm text-[#202922] placeholder-[#68716A] focus:border-[#456454] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded-[8px] border border-[#E3E1D8] bg-[#F4F3EE] p-1 text-xs">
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
                  ? "bg-[#263F34] text-[#F4F3EE]"
                  : "text-[#68716A] hover:text-[#202922]"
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
          className="rounded-[8px] border border-[#E3E1D8] bg-[#F4F3EE] px-3 py-2 text-xs font-medium text-[#202922]"
        >
          <option value="order">Sort: Curriculum Order</option>
          <option value="patterns">Sort: Most Patterns</option>
          <option value="questions">Sort: Most Questions</option>
          <option value="name">Sort: Name (A–Z)</option>
        </select>
      </div>

      {enrichedTopics.length === 0 ? (
        <div className="rounded-[10px] border border-dashed border-[#E3E1D8] bg-white p-10 text-center text-sm text-[#68716A]">
          No topics match &ldquo;{search}&rdquo;.
        </div>
      ) : null}

      {/* A. Data Structures — Architectural Blueprint Modules (3-col on 1440+, 2-col on md) */}
      {dsList.length > 0 ? (
        <section className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E3E1D8] pb-3">
            <div>
              <h2 className="text-2xl text-[#202922]">Data Structures</h2>
              <p className="text-sm text-[#68716A]">
                Foundational memory structures and their associated problem-solving patterns.
              </p>
            </div>
            <span className="font-mono text-xs text-[#68716A]">{dsList.length} domains</span>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {dsList.map(({ topic, stats, patternCount, topicPatternNames }) => (
              <Link
                key={topic.id}
                href={`/topics/${topic.slug}`}
                className="group flex flex-col justify-between rounded-[10px] border border-[#E3E1D8] bg-white p-6 transition-all hover:border-[#456454] hover:shadow-[0_4px_14px_rgba(32,41,34,0.06)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <TopicIllustration slug={topic.slug} category={topic.category} />
                    <span className="font-mono text-xs text-[#68716A]">
                      {patternCount} {patternCount === 1 ? "pattern" : "patterns"}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <h3 className="text-xl text-[#202922] group-hover:text-[#263F34]">
                      {topic.name}
                    </h3>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#68716A] transition-transform group-hover:translate-x-0.5 group-hover:text-[#263F34]" />
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-[#68716A]">{topic.summary}</p>

                  {topicPatternNames.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {topicPatternNames.map((name) => (
                        <span
                          key={name}
                          className="rounded bg-[#EDF1EC] px-2 py-0.5 text-[11px] font-medium text-[#263F34]"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="mt-5 space-y-2 border-t border-[#E3E1D8] pt-3.5">
                  <div className="flex items-center justify-between font-mono text-xs text-[#68716A]">
                    <span>{stats.total} questions</span>
                    <span className="text-[#202922]">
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

      {/* B. Algorithms — Structured Paradigm Ledger */}
      {algoList.length > 0 ? (
        <section className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E3E1D8] pb-3">
            <div>
              <h2 className="text-2xl text-[#202922]">Algorithms &amp; Problem-Solving Paradigms</h2>
              <p className="text-sm text-[#68716A]">
                Decision frameworks for searching, optimization, recursion, and state transitions.
              </p>
            </div>
            <span className="font-mono text-xs text-[#68716A]">{algoList.length} domains</span>
          </div>

          <div className="divide-y divide-[#E3E1D8] rounded-[10px] border border-[#E3E1D8] bg-white">
            {algoList.map(({ topic, stats, patternCount, topicPatternNames }) => (
              <Link
                key={topic.id}
                href={`/topics/${topic.slug}`}
                className="group flex flex-col justify-between gap-4 px-6 py-4.5 transition-colors hover:bg-[#F4F3EE]/70 lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="hidden sm:block">
                    <TopicIllustration slug={topic.slug} category={topic.category} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-lg text-[#202922] group-hover:text-[#263F34]">
                        {topic.name}
                      </h3>
                      <span className="rounded bg-[#F7EDE6] px-2 py-0.5 font-mono text-[11px] text-[#925634]">
                        {patternCount} {patternCount === 1 ? "pattern" : "patterns"}
                      </span>
                      {topicPatternNames.map((name) => (
                        <span
                          key={name}
                          className="rounded bg-[#F4F3EE] px-2 py-0.5 text-[11px] text-[#68716A]"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                    <p className="mt-1 text-sm text-[#68716A]">{topic.summary}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-5 lg:w-64">
                  <div className="flex-1">
                    <ProgressBar
                      percent={stats.completionPercent}
                      label={`${stats.solved}/${stats.total} solved`}
                    />
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#68716A] group-hover:text-[#263F34]" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
