import React from "react";
import { DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function TopicDetailLoading() {
  return (
    <div className="space-y-8 pb-12">
      <DsaLoadingState
        label="Opening topic..."
        variant="cards"
        count={6}
        delayMs={0}
      />
    </div>
  );
}
