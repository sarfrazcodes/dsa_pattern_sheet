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
    <div className="space-y-8 pb-12">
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

      <header className="border-b border-[var(--border)] pb-6">
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[var(--text-secondary)]">
          <Link href="/" className="hover:text-[var(--text)]">
            Home
          </Link>{" "}
          / <span className="text-[var(--text)]">Explore Topics</span>
        </nav>
        <h1 className="text-4xl text-[var(--text)]">Explore Topics</h1>
        <p className="mt-2 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)]">
          Topics represent core Data Structures and Algorithmic Domains. Open any topic to inspect
          its associated pattern modules and curated LeetCode &amp; Codeforces progression.
        </p>
      </header>

      <TopicsDirectoryClient />
    </div>
  );
}
