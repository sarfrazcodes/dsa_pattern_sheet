import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { TopicsDirectoryClient } from "@/components/topics/TopicsDirectoryClient";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "Explore Topics — Data Structures & Algorithms",
  description:
    "Browse 25 core Data Structures and Algorithmic Paradigms organized by reusable problem-solving patterns.",
  alternates: { canonical: "/topics" },
};

export default function TopicsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "/" },
            { "@type": "ListItem", position: 2, name: "Topics", item: "/topics" },
          ],
        }}
      />

      <header className="border-b border-[#E4E1D9] pb-6">
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[#777B73]">
          <Link href="/" className="hover:text-[#292D29]">
            Home
          </Link>{" "}
          / <span className="text-[#292D29]">Explore Topics</span>
        </nav>
        <h1 className="text-3xl font-semibold text-[#292D29]">Explore Topics</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#777B73]">
          Topics are core Data Structures and Algorithmic Domains. Open any topic to study its
          associated patterns and practice curated LeetCode and Codeforces problems.
        </p>
      </header>

      <TopicsDirectoryClient />
    </div>
  );
}
