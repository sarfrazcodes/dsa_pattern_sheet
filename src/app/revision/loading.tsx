import React from "react";
import { DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function RevisionLoading() {
  return (
    <div className="space-y-6 pb-12">
      <DsaLoadingState
        label="Synchronising learning progress..."
        variant="rows"
        count={6}
        delayMs={0}
      />
    </div>
  );
}
