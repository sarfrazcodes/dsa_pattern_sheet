"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import {
  calculateTopicPatternProgress,
  calculateTopicProgress,
} from "@/domain/progress";
import { ProgressBar } from "@/components/ui/Badges";
import { QuestionTable } from "@/components/questions/QuestionTable";

export function TopicDetailClient({ topicId, topicSlug }: { topicId: string; topicSlug: string }) {
  const { snapshot } = useDsa();

  const topicStats = calculateTopicProgress(
    topicId,
    snapshot.topicPatterns,
    snapshot.assignments,
    snapshot.questions,
    snapshot.progressByQuestionId
  );

  const topicPatterns = snapshot.topicPatterns
    .filter((tp) => tp.topicId === topicId)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const tpIds = new Set(topicPatterns.map((tp) => tp.id));
  const distinctQuestionIds = new Set(
    snapshot.assignments
      .filter((a) => tpIds.has(a.topicPatternId))
      .map((a) => a.questionId)
  );
  const topicQuestions = snapshot.questions.filter((q) => distinctQuestionIds.has(q.id));

  return (
    <div className="space-y-8">
      {/* Derived Topic Stats */}
      <div className="grid gap-4 rounded-[8px] border border-[#DEDCD4] bg-white p-5 sm:grid-cols-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#5E6875]">
            Distinct Questions
          </div>
          <div className="mt-1 font-serif text-2xl font-semibold text-[#141B27]">
            {topicStats.total}
          </div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#5E6875]">
            Solved
          </div>
          <div className="mt-1 font-serif text-2xl font-semibold text-[#3B5238]">
            {topicStats.solved}
          </div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#5E6875]">
            Attempted / Revision
          </div>
          <div className="mt-1 font-serif text-2xl font-semibold text-[#B8795B]">
            {topicStats.attempted + topicStats.needsRevision}
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <ProgressBar percent={topicStats.completionPercent} label="Topic Mastery" />
        </div>
      </div>

      {/* Associated TopicPatterns */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[#141B27]">
          Patterns Under This Topic ({topicPatterns.length})
        </h2>
        {topicPatterns.length === 0 ? (
          <div className="rounded-[8px] border border-dashed border-[#DEDCD4] bg-white p-6 text-sm text-[#5E6875]">
            Detailed Topic-Pattern guides for this domain are scheduled in the curriculum roadmap.
            Explore active guides in{" "}
            <Link href="/topics/arrays" className="text-[#54718B] underline">
              Arrays
            </Link>
            ,{" "}
            <Link href="/topics/strings" className="text-[#54718B] underline">
              Strings
            </Link>
            ,{" "}
            <Link href="/topics/linked-lists" className="text-[#54718B] underline">
              Linked Lists
            </Link>
            , and{" "}
            <Link href="/topics/graphs" className="text-[#54718B] underline">
              Graphs
            </Link>
            .
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {topicPatterns.map((tp) => {
              const pattern = snapshot.patterns.find((p) => p.id === tp.patternId);
              const tpStats = calculateTopicPatternProgress(
                tp.id,
                snapshot.assignments,
                snapshot.questions,
                snapshot.progressByQuestionId
              );

              return (
                <Link
                  key={tp.id}
                  href={`/patterns/${topicSlug}/${tp.slug}`}
                  className="group flex flex-col justify-between rounded-[8px] border border-[#DEDCD4] bg-white p-5 transition-colors hover:border-[#54718B]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-semibold text-[#141B27] group-hover:text-[#54718B]">
                        {pattern?.name ?? tp.slug}
                      </h3>
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#5E6875] group-hover:text-[#54718B]" />
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#5E6875]">
                      {tp.introduction}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tp.problemKeywords.slice(0, 4).map((kw) => (
                        <span
                          key={kw}
                          className="rounded bg-[#F2EFE7] px-2 py-0.5 font-mono text-[10px] text-[#5E6875]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-[#DEDCD4] pt-3">
                    <div className="flex items-center justify-between text-xs text-[#5E6875]">
                      <span>
                        {tpStats.solved}/{tpStats.total} solved
                      </span>
                      <span className="font-mono text-[11px]">
                        Target: {tp.targetLeetcodeCount} LC · {tp.targetCodeforcesCount} CF
                      </span>
                    </div>
                    <ProgressBar percent={tpStats.completionPercent} />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {topicQuestions.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-[#141B27]">
            All Questions in This Topic ({topicQuestions.length})
          </h2>
          <QuestionTable questions={topicQuestions} />
        </section>
      ) : null}
    </div>
  );
}
