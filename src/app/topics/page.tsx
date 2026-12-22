import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { loadPublicCurriculum } from "@/lib/supabase/serverCurriculum";
import { buildOpenGraph, toAbsoluteUrl } from "@/lib/seo/config";
import { TopicsDirectoryClient } from "@/components/topics/TopicsDirectoryClient";
import { JsonLd } from "@/components/seo/JsonLd";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Explore DSA Topics & Patterns Roadmap",
  description:
    "Browse all 9 main tracks and 25 core Data Structures and Algorithms topics organized by reusable problem-solving patterns and C++ practice.",
  alternates: { canonical: "/topics" },
  openGraph: buildOpenGraph({
    title: "Explore DSA Topics & Patterns Roadmap | GrabDSA",
    description:
      "Browse all 9 main tracks and 25 core Data Structures and Algorithms topics organized by reusable problem-solving patterns.",
    url: "/topics",
  }),
};

export default async function TopicsPage() {
  const initialCurriculum = await loadPublicCurriculum();

  return (
    <div className="space-y-5 pb-12 sm:space-y-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: toAbsoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "Topics", item: toAbsoluteUrl("/topics") },
          ],
        }}
      />

      <header className="border-b border-[var(--border)] pb-4 sm:pb-6">
        <nav aria-label="Breadcrumb" className="mb-2 text-xs text-[var(--text-secondary)] sm:mb-3">
          <Link href="/" className="hover:text-[var(--text)]">
            Home
          </Link>{" "}
          / <span className="text-[var(--text)]">Explore Topics</span>
        </nav>
        <h1 className="text-2xl text-[var(--text)] sm:text-4xl">Explore Topics</h1>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-2 sm:text-base">
          Topics represent core Data Structures and Algorithmic Domains. Open any topic to inspect
          its associated pattern modules and curated LeetCode, Codeforces, and GeeksforGeeks progression.
        </p>
      </header>

      <TopicsDirectoryClient initialCurriculum={initialCurriculum} />
    </div>
  );
}
