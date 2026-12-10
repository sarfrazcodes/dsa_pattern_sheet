import React from "react";
import { DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function MySolvedQuestionsLoading() {
  return (
    <div className="mx-auto w-full max-w-[1550px] py-6">
      <DsaLoadingState label="Opening your personal solved questions archive..." variant="rows" count={6} delayMs={0} />
    </div>
  );
}
