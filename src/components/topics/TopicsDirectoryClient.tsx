"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { calculateTopicProgress } from "@/domain/progress";
import type { TopicCategory } from "@/domain/types";
import { ProgressBar } from "@/components/ui/Badges";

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
        const patternCount = snapshot.topicPatterns.filter(
          (tp) => tp.topicId === topic.id
        ).length;
        return { topic, stats, patternCount };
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
    <div className="space-y-8">
      {/* Search, Category Filter & Sort Toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-[8px] border border-[#DEDCD4] bg-white p-3">
        <div className="relative min-w-[210px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#5E6875]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter topics by name or concept..."
            className="w-full rounded-[6px] border border-[#DEDCD4] bg-[#F2EFE7] py-1.5 pl-9 pr-3 text-sm text-[#141B27] placeholder-[#5E6875] focus:border-[#54718B] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded-[6px] border border-[#DEDCD4] bg-[#F2EFE7] p-1 text-xs">
          {(
            [
              { id: "all", label: "All" },
              { id: "data_structure", label: "Data Structures" },
              { id: "algorithm", label: "Algorithms" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`rounded-[4px] px-2.5 py-1 font-medium transition-colors ${
                categoryFilter === tab.id
                  ? "bg-[#141B27] text-[#F2EFE7]"
                  : "text-[#5E6875] hover:text-[#141B27]"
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
          className="rounded-[6px] border border-[#DEDCD4] bg-[#F2EFE7] px-3 py-1.5 text-xs font-medium text-[#141B27]"
        >
          <option value="order">Sort: Curriculum Order</option>
          <option value="patterns">Sort: Most Patterns</option>
          <option value="questions">Sort: Most Questions</option>
          <option value="name">Sort: Name (A–Z)</option>
        </select>
      </div>

      {enrichedTopics.length === 0 ? (
        <div className="rounded-[8px] border border-dashed border-[#DEDCD4] bg-white p-8 text-center text-sm text-[#5E6875]">
          No topics match &ldquo;{search}&rdquo;.
        </div>
      ) : null}

      {/* A. Data Structures — Structured 2-Column Editorial Index */}
      {dsList.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-[#DEDCD4] pb-2">
            <h2 className="text-xl font-semibold text-[#141B27]">A. Data Structures</h2>
            <span className="font-mono text-xs text-[#5E6875]">{dsList.length} domains</span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {dsList.map(({ topic, stats, patternCount }) => (
              <Link
                key={topic.id}
                href={`/topics/${topic.slug}`}
                className="group flex flex-col justify-between rounded-[8px] border border-[#DEDCD4] bg-white p-5 transition-colors hover:border-[#54718B]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold text-[#141B27] group-hover:text-[#54718B]">
                      {topic.name}
                    </h3>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#5E6875] transition-transform group-hover:translate-x-0.5 group-hover:text-[#54718B]" />
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5E6875]">{topic.summary}</p>
                </div>

                <div className="mt-4 space-y-2 border-t border-[#DEDCD4] pt-3">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#5E6875]">
                    <span>
                      {patternCount} {patternCount === 1 ? "pattern" : "patterns"} · {stats.total}{" "}
                      {stats.total === 1 ? "question" : "questions"}
                    </span>
                    <span className="text-[#141B27]">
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

      {/* B. Algorithms — Clean Architectural Table/List Layout */}
      {algoList.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-[#DEDCD4] pb-2">
            <h2 className="text-xl font-semibold text-[#141B27]">
              B. Algorithms and Problem-Solving Paradigms
            </h2>
            <span className="font-mono text-xs text-[#5E6875]">{algoList.length} domains</span>
          </div>
          <div className="divide-y divide-[#DEDCD4] rounded-[8px] border border-[#DEDCD4] bg-white">
            {algoList.map(({ topic, stats, patternCount }) => (
              <Link
                key={topic.id}
                href={`/topics/${topic.slug}`}
                className="group flex flex-col justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#F2EFE7]/60 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-[#141B27] group-hover:text-[#54718B]">
                      {topic.name}
                    </h3>
                    <span className="rounded bg-[#F2EFE7] px-2 py-0.5 font-mono text-[10px] text-[#5E6875]">
                      {patternCount} {patternCount === 1 ? "pattern" : "patterns"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#5E6875]">{topic.summary}</p>
                </div>

                <div className="flex shrink-0 items-center gap-4 sm:w-56">
                  <div className="flex-1">
                    <ProgressBar
                      percent={stats.completionPercent}
                      label={`${stats.solved}/${stats.total} solved`}
                    />
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#5E6875] group-hover:text-[#54718B]" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
