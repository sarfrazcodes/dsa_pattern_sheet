"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, RotateCcw } from "lucide-react";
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

  const dueCount = revisionQuestions.filter(
    (q) => snapshot.progressByQuestionId[q.id]?.status === "needs_revision"
  ).length;
  const mistakeLoggedCount = revisionQuestions.filter((q) =>
    Boolean(snapshot.progressByQuestionId[q.id]?.mistakes?.trim())
  ).length;

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <p className="font-mono text-xs text-[var(--accent-secondary)]">Spaced Review</p>
          <h1 className="mt-1 text-4xl text-[var(--text)]">Revision Queue</h1>
          <p className="mt-1.5 text-base text-[var(--text-secondary)]">
            Problems marked <strong className="text-[var(--text)]">Needs Revision</strong>,
            scheduled with a revision date, or carrying recorded mistake logs.
          </p>
        </div>

        <div className="surface-panel flex items-center gap-5 rounded-[10px] px-5 py-3 text-xs">
          <div>
            <div className="text-[var(--text-secondary)]">Flagged</div>
            <div className="font-serif text-2xl text-[var(--accent-secondary)]">{dueCount}</div>
          </div>
          <div className="h-8 w-px bg-[var(--border)]" />
          <div>
            <div className="text-[var(--text-secondary)]">Mistake Logs</div>
            <div className="font-serif text-2xl text-[var(--text)]">{mistakeLoggedCount}</div>
          </div>
        </div>
      </header>

      {revisionQuestions.length === 0 ? (
        <div className="surface-panel rounded-[12px] p-10 text-center">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-2xl text-[var(--text)]">Your revision queue is clear</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
            When a problem takes multiple attempts or reveals an edge-case blind spot, mark it as{" "}
            <strong className="text-[var(--text)]">Needs Revision</strong> or log a mistake in the
            Question Bank to schedule it here.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/questions" className="btn-3d btn-3d-primary px-5 py-2.5 text-sm">
              <span>Browse Question Bank</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/pattern-recognition" className="btn-3d btn-3d-secondary px-5 py-2.5 text-sm">
              <RotateCcw className="h-4 w-4" />
              <span>Practice Recognition</span>
            </Link>
          </div>
        </div>
      ) : (
        <QuestionTable questions={revisionQuestions} />
      )}
    </div>
  );
}
