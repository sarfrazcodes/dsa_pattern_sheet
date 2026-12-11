import React from "react";
import { DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function RootLoading() {
  return (
    <div className="mx-auto w-full max-w-[1550px] py-6">
      <DsaLoadingState label="Preparing your learning space..." variant="cards" count={6} delayMs={0} />
    </div>
  );
}
