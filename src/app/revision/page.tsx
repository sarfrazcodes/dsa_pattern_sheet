"use client";

import React from "react";
import { useDsa } from "@/context/DsaContext";
import { QuestionTable } from "@/components/questions/QuestionTable";

export default function RevisionPage() {
  const { snapshot } = useDsa();

  const revisionQuestions = snapshot.questions.filter((q) => {
    const prog = snapshot.progressByQuestionId[q.id];
    return (
      prog?.status === "needs_revision" ||
      Boolean(prog?.revisionDueAt) ||
      Boolean(prog?.mistakes?.trim())
    );
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      <header className="border-b border-[#E4E1D9] pb-5">
        <h1 className="text-3xl font-semibold text-[#292D29]">Revision Queue</h1>
        <p className="mt-1 text-sm text-[#777B73]">
          Problems marked <strong className="text-[#292D29]">Needs Revision</strong>, scheduled with
          a revision date, or carrying recorded mistake logs.
        </p>
      </header>

      <QuestionTable
        questions={revisionQuestions}
        emptyMessage="Your revision queue is clear. Mark any problem as Needs Revision or add a mistake note to review it here."
      />
    </div>
  );
}
