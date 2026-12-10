import React from "react";
import { DsaLoadingState } from "@/components/ui/DsaLoadingState";

export default function PracticeLoading() {
  return (
    <div className="mx-auto w-full max-w-[1550px] py-6">
      <DsaLoadingState label="Preparing company-wise DSA practice..." variant="rows" count={6} delayMs={0} />
    </div>
  );
}
