"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { calculateTopicProgress } from "@/domain/progress";
import { ProgressBar } from "@/components/ui/Badges";

export function TopicsDirectoryClient() {
  const { snapshot } = useDsa();

  const dsTopics = snapshot.topics
    .filter((t) => t.category === "data_structure")
    .sort((a, b) => a.displayOrder - b.displayOrder);
  const algoTopics = snapshot.topics
    .filter((t) => t.category === "algorithm")
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const renderGroup = (title: string, items: typeof dsTopics) => (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-[#292D29]">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((topic) => {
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

          return (
            <Link
              key={topic.id}
              href={`/topics/${topic.slug}`}
              className="group flex flex-col justify-between rounded-lg border border-[#E4E1D9] bg-white p-5 transition-colors hover:border-[#526B55]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold text-[#292D29] group-hover:text-[#526B55]">
                    {topic.name}
                  </h3>
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[#777B73] transition-transform group-hover:translate-x-0.5 group-hover:text-[#526B55]" />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#777B73]">{topic.summary}</p>
              </div>

              <div className="mt-4 space-y-2 border-t border-[#E4E1D9] pt-3">
                <div className="flex items-center justify-between text-xs text-[#777B73]">
                  <span>
                    {patternCount} {patternCount === 1 ? "pattern" : "patterns"}
                  </span>
                  <span className="font-mono text-[#292D29]">
                    {stats.solved}/{stats.total} solved
                  </span>
                </div>
                <ProgressBar percent={stats.completionPercent} />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="space-y-10">
      {renderGroup("A. Data Structures", dsTopics)}
      {renderGroup("B. Algorithms and Problem-Solving Paradigms", algoTopics)}
    </div>
  );
}
