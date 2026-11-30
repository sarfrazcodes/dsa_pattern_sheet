"use client";

import React, { useMemo } from "react";
import { Target } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { calculateTopicPatternProgress } from "@/domain/progress";
import { ProgressBar } from "@/components/ui/Badges";
import { QuestionTable } from "@/components/questions/QuestionTable";

export function TopicPatternClient({
  topicPatternId,
  patternName,
  topicName,
}: {
  topicPatternId: string;
  patternName: string;
  topicName: string;
}) {
  const { snapshot } = useDsa();

  const stats = calculateTopicPatternProgress(
    topicPatternId,
    snapshot.assignments,
    snapshot.questions,
    snapshot.progressByQuestionId
  );

  const orderedQuestions = useMemo(() => {
    const assigns = snapshot.assignments
      .filter((a) => a.topicPatternId === topicPatternId)
      .sort((a, b) => a.progressionOrder - b.progressionOrder);
    const qMap = new Map(snapshot.questions.map((q) => [q.id, q]));
    return assigns
      .map((a) => qMap.get(a.questionId))
      .filter((q): q is NonNullable<typeof q> => Boolean(q && q.isPublished));
  }, [snapshot.assignments, snapshot.questions, topicPatternId]);

  const remaining = Math.max(0, stats.total - stats.solved);

  return (
    <section id="practice-section" className="scroll-mt-8 space-y-5 border-t border-[#DEDCD4] pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#54718B]">
            <Target className="h-3.5 w-3.5" />
            <span>Mode B · Pattern-Specific Practice</span>
          </div>
          <h2 className="mt-1 text-2xl font-semibold text-[#141B27]">
            Practice: {patternName} in {topicName}
          </h2>
        </div>
      </div>

      <div className="grid gap-4 rounded-[8px] border border-[#DEDCD4] bg-white p-5 sm:grid-cols-5">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#5E6875]">Total</div>
          <div className="mt-1 font-serif text-xl font-semibold text-[#141B27]">{stats.total}</div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#5E6875]">Solved</div>
          <div className="mt-1 font-serif text-xl font-semibold text-[#3B5238]">{stats.solved}</div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#5E6875]">Attempted</div>
          <div className="mt-1 font-serif text-xl font-semibold text-[#B8795B]">
            {stats.attempted}
          </div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#5E6875]">Remaining</div>
          <div className="mt-1 font-serif text-xl font-semibold text-[#141B27]">{remaining}</div>
        </div>
        <div className="flex flex-col justify-center">
          <ProgressBar percent={stats.completionPercent} label="Pattern Progress" />
        </div>
      </div>

      <QuestionTable
        questions={orderedQuestions}
        emptyMessage="No questions assigned to this Topic-Pattern yet. Use Question Bank → Add Question to add one."
      />
    </section>
  );
}
