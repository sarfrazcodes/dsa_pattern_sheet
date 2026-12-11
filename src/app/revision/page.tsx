"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, RotateCcw } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { QuestionTable } from "@/components/questions/QuestionTable";

export default function RevisionPage() {
  const { snapshot, isGuest } = useDsa();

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
    <div className="space-y-5 pb-12 sm:space-y-8">
      <header className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4 sm:pb-6">
        <div>
          <p className="font-mono text-xs text-[var(--accent-secondary)]">Spaced Review</p>
          <h1 className="mt-1 text-2xl text-[var(--text)] sm:text-4xl">Revision Queue</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)] sm:mt-1.5 sm:text-base">
            Problems marked <strong className="text-[var(--text)]">Needs Revision</strong>,
            scheduled with a revision date, or carrying recorded mistake logs.
          </p>
        </div>

        <div className="surface-panel grid w-full grid-cols-2 items-center gap-4 rounded-[10px] px-4 py-2.5 text-xs sm:flex sm:w-auto sm:gap-5 sm:px-5 sm:py-3">
          <div>
            <div className="text-[var(--text-secondary)]">Flagged</div>
            <div className="font-serif text-xl text-[var(--accent-secondary)] sm:text-2xl">{dueCount}</div>
          </div>
          <div className="sm:border-l sm:border-[var(--border)] sm:pl-5">
            <div className="text-[var(--text-secondary)]">Mistake Logs</div>
            <div className="font-serif text-xl text-[var(--text)] sm:text-2xl">{mistakeLoggedCount}</div>
          </div>
        </div>
      </header>

      {revisionQuestions.length === 0 ? (
        <div className="surface-panel rounded-[12px] p-6 text-center sm:p-10">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-2xl text-[var(--text)]">
            {isGuest ? "Sign in to build your revision queue" : "Your revision queue is clear"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
            {isGuest ? (
              <>
                After signing in, any problem you mark as{" "}
                <strong className="text-[var(--text)]">Needs Revision</strong> or add a mistake log
                to appears here with due dates for spaced review.
              </>
            ) : (
              <>
                When a problem takes multiple attempts or reveals an edge-case blind spot, mark it
                as <strong className="text-[var(--text)]">Needs Revision</strong> or log a mistake
                in the Question Bank to schedule it here.
              </>
            )}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {isGuest ? (
              <Link href="/login?redirect=%2Frevision" className="btn-3d btn-3d-primary px-5 py-2.5 text-sm">
                <span>Sign In to Save Progress</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : null}
            <Link
              href="/questions"
              className={`btn-3d ${isGuest ? "btn-3d-secondary" : "btn-3d-primary"} px-5 py-2.5 text-sm`}
            >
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
