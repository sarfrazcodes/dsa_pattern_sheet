import React, { Suspense } from "react";
import type { Metadata } from "next";
import { toAbsoluteUrl } from "@/lib/seo/config";
import { JsonLd } from "@/components/seo/JsonLd";
import { DsaLoadingState } from "@/components/ui/DsaLoadingState";
import { PracticeWorkspace } from "@/components/practice/PracticeWorkspace";

export const metadata: Metadata = {
  title: "Company-Wise DSA Practice",
  description:
    "Prepare for technical coding interviews with company-wise DSA question collections, verified platform tags, pattern filters, and focused practice sessions.",
  alternates: { canonical: "/practice" },
  openGraph: {
    title: "Company-Wise DSA Practice | GrabDSA",
    description:
      "Prepare for coding interviews with curated questions associated with leading technology companies.",
    url: toAbsoluteUrl("/practice"),
  },
};

export default function PracticePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Company-Wise DSA Practice | GrabDSA",
          url: toAbsoluteUrl("/practice"),
          description:
            "Curated Data Structures and Algorithms interview practice organized by company associations, difficulty, topics, and problem-solving patterns.",
        }}
      />
      <Suspense fallback={<DsaLoadingState label="Loading practice hub..." variant="rows" count={6} />}>
        <PracticeWorkspace />
      </Suspense>
    </>
  );
}
