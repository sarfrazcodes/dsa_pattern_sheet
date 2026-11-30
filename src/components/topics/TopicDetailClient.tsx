"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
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
    <div className="space-y-10">
      {/* Practice Statistics Bar */}
      <div className="grid gap-4 rounded-[10px] border border-[#E3E1D8] bg-white p-6 sm:grid-cols-4">
        <div>
          <div className="text-xs font-medium text-[#68716A]">Distinct Questions</div>
          <div className="mt-1 font-serif text-3xl text-[#202922]">{topicStats.total}</div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#68716A]">Solved</div>
          <div className="mt-1 font-serif text-3xl text-[#263F34]">{topicStats.solved}</div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#68716A]">Attempted / Revision</div>
          <div className="mt-1 font-serif text-3xl text-[#B77B57]">
            {topicStats.attempted + topicStats.needsRevision}
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <ProgressBar percent={topicStats.completionPercent} label="Topic Mastery" />
        </div>
      </div>

      {/* Associated Pattern Learning Modules */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl text-[#202922]">
            Pattern Learning Modules ({topicPatterns.length})
          </h2>
          <span className="text-xs text-[#68716A]">
            Select a module for tutorial, visualiser &amp; focused practice
          </span>
        </div>

        {topicPatterns.length === 0 ? (
          <div className="rounded-[10px] border border-dashed border-[#E3E1D8] bg-white p-8 text-sm text-[#68716A]">
            Detailed Topic-Pattern guides for this domain are scheduled in the curriculum roadmap.
            Explore active modules in{" "}
            <Link href="/topics/arrays" className="font-medium text-[#263F34] underline">
              Arrays
            </Link>
            ,{" "}
            <Link href="/topics/strings" className="font-medium text-[#263F34] underline">
              Strings
            </Link>
            ,{" "}
            <Link href="/topics/linked-lists" className="font-medium text-[#263F34] underline">
              Linked Lists
            </Link>
            , and{" "}
            <Link href="/topics/graphs" className="font-medium text-[#263F34] underline">
              Graphs
            </Link>
            .
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {topicPatterns.map((tp, idx) => {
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
                  className="group flex flex-col justify-between rounded-[10px] border border-[#E3E1D8] bg-white p-6 transition-all hover:border-[#456454] hover:shadow-[0_4px_14px_rgba(32,41,34,0.06)]"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#68716A]">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[#456454]">
                        <BookOpen className="h-3.5 w-3.5" />
                        Module {idx + 1}
                      </span>
                      <span className="font-mono">{tp.timeComplexity}</span>
                    </div>

                    <div className="mt-2 flex items-start justify-between gap-2">
                      <h3 className="text-2xl text-[#202922] group-hover:text-[#263F34]">
                        {pattern?.name ?? tp.slug}
                      </h3>
                      <ArrowRight className="mt-1.5 h-4 w-4 shrink-0 text-[#68716A] transition-transform group-hover:translate-x-0.5 group-hover:text-[#263F34]" />
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-[#68716A]">
                      {tp.introduction}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tp.problemKeywords.slice(0, 4).map((kw) => (
                        <span
                          key={kw}
                          className="rounded bg-[#F4F3EE] px-2.5 py-0.5 font-mono text-xs text-[#202922]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-[#E3E1D8] pt-4">
                    <div className="flex items-center justify-between text-xs text-[#68716A]">
                      <span>
                        {tpStats.solved}/{tpStats.total} solved
                      </span>
                      <span className="font-mono">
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
          <h2 className="text-2xl text-[#202922]">
            Recommended Questions ({topicQuestions.length})
          </h2>
          <QuestionTable questions={topicQuestions} />
        </section>
      ) : null}
    </div>
  );
}
