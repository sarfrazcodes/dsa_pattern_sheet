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
    <div className="space-y-6 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E3E1D8] pb-6">
        <div>
          <p className="font-mono text-xs text-[#456454]">Practice Library</p>
          <h1 className="mt-1 text-4xl text-[#202922]">Question Bank</h1>
          <p className="mt-1.5 text-base text-[#68716A]">
            Curated LeetCode and Codeforces problems ({snapshot.questions.length} total). Duplicate
            entries are prevented by platform + problem ID.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#263F34] px-4 py-2.5 text-sm font-medium text-[#F4F3EE] transition-colors hover:bg-[#456454]"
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
