"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { QuestionTable } from "@/components/questions/QuestionTable";
import { AddQuestionModal } from "@/components/questions/AddQuestionModal";

export default function QuestionBankPage() {
  const { snapshot } = useDsa();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DEDCD4] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#54718B]">
            Practice Library
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-[#141B27]">Question Bank</h1>
          <p className="mt-1 text-sm text-[#5E6875]">
            Curated LeetCode and Codeforces problems ({snapshot.questions.length} total). Duplicate
            entries are prevented by platform + problem ID.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#141B27] px-4 py-2 text-sm font-medium text-[#F2EFE7] transition-colors hover:bg-[#222D3B]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Question</span>
        </button>
      </header>

      <QuestionTable questions={snapshot.questions} />

      <AddQuestionModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
