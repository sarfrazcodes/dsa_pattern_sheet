"use client";

import React, { useState } from "react";
import { Lock, Plus } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { QuestionTable } from "@/components/questions/QuestionTable";
import { AddQuestionModal } from "@/components/questions/AddQuestionModal";
import { DsaErrorState, DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function QuestionBankPage() {
  const { snapshot, isGuest, openAuthPrompt, loadState, loadError, retryLoad } = useDsa();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="space-y-6 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div className="min-w-0">
          <p className="font-mono text-xs text-[var(--accent)]">Practice Library</p>
          <h1 className="mt-1 text-3xl text-[var(--text)] sm:text-4xl">Question Bank</h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] sm:text-base">
            Curated LeetCode, Codeforces, and GeeksforGeeks problems with verified company tags (
            {loadState === "loading" ? "loading..." : `${snapshot.questions.length} total`}).
            Duplicate entries are prevented by platform + problem ID.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            isGuest ? openAuthPrompt("add custom questions") : setModalOpen(true)
          }
          className="btn-3d btn-3d-primary w-full px-4 py-2.5 text-sm sm:w-auto"
        >
          {isGuest ? <Lock className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>Add Question</span>
        </button>
      </header>

      {loadState === "loading" ? (
        <DsaLoadingState label="Loading question bank..." variant="rows" count={6} />
      ) : loadState === "error" ? (
        <DsaErrorState message={loadError} onRetry={retryLoad} />
      ) : (
        <QuestionTable questions={snapshot.questions} enableServerSearch />
      )}

      <AddQuestionModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
