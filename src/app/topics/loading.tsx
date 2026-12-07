import React from "react";
import { DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function TopicsLoading() {
  return (
    <div className="space-y-8 pb-12">
      <header className="border-b border-[var(--border)] pb-6">
        <p className="font-mono text-xs text-[var(--accent)]">Curriculum Directory</p>
        <h1 className="mt-1 text-4xl text-[var(--text)]">Explore Topics</h1>
      </header>
      <DsaLoadingState
        label="Preparing pattern library..."
        variant="cards"
        count={9}
        delayMs={0}
      />
    </div>
  );
}
