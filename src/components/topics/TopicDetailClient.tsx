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
      <div className="grid gap-4 rounded-lg border border-[#E4E1D9] bg-white p-5 sm:grid-cols-4">
        <div>
          <div className="text-xs text-[#777B73]">Distinct Questions</div>
          <div className="mt-1 font-serif text-2xl font-semibold text-[#292D29]">
            {topicStats.total}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#777B73]">Solved</div>
          <div className="mt-1 font-serif text-2xl font-semibold text-[#526B55]">
            {topicStats.solved}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#777B73]">Attempted / Revision</div>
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
        <h2 className="text-xl font-semibold text-[#292D29]">
          Patterns Under This Topic ({topicPatterns.length})
        </h2>
        {topicPatterns.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#E4E1D9] bg-white p-6 text-sm text-[#777B73]">
            Detailed Topic-Pattern guides for this domain are scheduled in the curriculum roadmap.
            You can already add custom questions to this topic or explore{" "}
            <Link href="/topics/arrays" className="text-[#526B55] underline">
              Arrays
            </Link>
            ,{" "}
            <Link href="/topics/strings" className="text-[#526B55] underline">
              Strings
            </Link>
            ,{" "}
            <Link href="/topics/linked-lists" className="text-[#526B55] underline">
              Linked Lists
            </Link>
            , and{" "}
            <Link href="/topics/graphs" className="text-[#526B55] underline">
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
                  className="group flex flex-col justify-between rounded-lg border border-[#E4E1D9] bg-white p-5 transition-colors hover:border-[#526B55]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-semibold text-[#292D29] group-hover:text-[#526B55]">
                        {pattern?.name ?? tp.slug}
                      </h3>
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#777B73] group-hover:text-[#526B55]" />
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#777B73]">
                      {tp.introduction}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tp.problemKeywords.slice(0, 4).map((kw) => (
                        <span
                          key={kw}
                          className="rounded bg-[#F6F5F0] px-2 py-0.5 text-[11px] text-[#777B73]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-[#E4E1D9] pt-3">
                    <div className="flex items-center justify-between text-xs text-[#777B73]">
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

      {/* Topic Question List */}
      {topicQuestions.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-[#292D29]">
            All Questions in This Topic ({topicQuestions.length})
          </h2>
          <QuestionTable questions={topicQuestions} />
        </section>
      ) : null}
    </div>
  );
}
