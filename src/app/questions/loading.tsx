import React from "react";
import { DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function QuestionsLoading() {
  return (
    <div className="space-y-6 pb-12">
      <DsaLoadingState
        label="Fetching curated questions..."
        variant="rows"
        count={8}
        delayMs={0}
      />
    </div>
  );
}
