import React from "react";
import { DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function PatternDetailLoading() {
  return (
    <div className="space-y-8 pb-12">
      <DsaLoadingState
        label="Fetching curated questions..."
        variant="detail"
        count={4}
        delayMs={0}
      />
    </div>
  );
}
