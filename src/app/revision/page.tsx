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
    <div className="space-y-6 pb-12">
      <header className="border-b border-[#E3E1D8] pb-6">
        <p className="font-mono text-xs text-[#B77B57]">Spaced Review</p>
        <h1 className="mt-1 text-4xl text-[#202922]">Revision Queue</h1>
        <p className="mt-1.5 text-base text-[#68716A]">
          Problems marked <strong className="text-[#202922]">Needs Revision</strong>, scheduled with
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
