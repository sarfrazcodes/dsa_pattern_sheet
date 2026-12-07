import React from "react";
import { DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function PatternRecognitionLoading() {
  return (
    <div className="space-y-6 pb-12">
      <DsaLoadingState
        label="Preparing pattern library..."
        variant="detail"
        count={4}
        delayMs={0}
      />
    </div>
  );
}
