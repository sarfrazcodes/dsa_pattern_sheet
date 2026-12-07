import React from "react";
import { DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function ProfileLoading() {
  return (
    <div className="space-y-8 pb-12">
      <DsaLoadingState
        label="Synchronising learning progress..."
        variant="cards"
        count={6}
        delayMs={0}
      />
    </div>
  );
}
