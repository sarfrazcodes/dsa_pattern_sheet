import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Compass, Layers, Target } from "lucide-react";
import { SEED_PATTERNS, SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { SEED_QUESTIONS } from "@/lib/seed/questions";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "DSA Nexus — Structured DSA Learning & Pattern Recognition",
  description:
    "Master Data Structures and Algorithms through reusable problem-solving patterns, spoiler-free Pattern Recognition Practice, and curated LeetCode & Codeforces sheets.",
  alternates: { canonical: "/" },
};

export default function LandingPage() {
  const dsTopics = SEED_TOPICS.filter((t) => t.category === "data_structure");
  const algoTopics = SEED_TOPICS.filter((t) => t.category === "algorithm");

  return (
    <div className="mx-auto max-w-5xl space-y-12 pb-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "DSA Nexus",
          description:
            "Structured Data Structures and Algorithms learning and pattern recognition platform.",
        }}
      />

      {/* Hero */}
      <section className="border-b border-[#E4E1D9] pb-10 pt-2">
        <p className="mb-3 font-mono text-xs uppercase tracking-widest text-[#526B55]">
          Structured Interview & Placement Preparation
        </p>
        <h1 className="max-w-3xl text-3xl font-semibold leading-tight text-[#292D29] sm:text-4xl">
          Learn Data Structures and Algorithms by the patterns that actually solve them.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#777B73]">
          DSA Nexus separates <strong className="font-medium text-[#292D29]">Topics</strong> from{" "}
          <strong className="font-medium text-[#292D29]">Reusable Patterns</strong>. Understand how
          Two Pointers behaves differently on Arrays versus Linked Lists, practice identifying
          techniques without spoilers, and track LeetCode and Codeforces progress automatically.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/topics"
            className="inline-flex items-center gap-2 rounded-md bg-[#526B55] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#435946]"
          >
            <span>Explore Topics</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/pattern-recognition"
            className="inline-flex items-center gap-2 rounded-md border border-[#E4E1D9] bg-white px-4 py-2.5 text-sm font-medium text-[#292D29] transition-colors hover:bg-[#EFECE4]"
          >
            <Compass className="h-4 w-4 text-[#B8795B]" />
            <span>Pattern Recognition Mode</span>
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-md border border-[#E4E1D9] bg-transparent px-4 py-2.5 text-sm font-medium text-[#777B73] transition-colors hover:bg-white hover:text-[#292D29]"
          >
            <span>Open Dashboard</span>
          </Link>
        </div>

        {/* Concise Metrics Strip */}
        <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-[#E4E1D9] pt-6 sm:grid-cols-4">
          <div>
            <dt className="text-xs text-[#777B73]">Core Topics</dt>
            <dd className="mt-1 font-serif text-2xl font-semibold text-[#292D29]">
              {SEED_TOPICS.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#777B73]">Reusable Patterns</dt>
            <dd className="mt-1 font-serif text-2xl font-semibold text-[#292D29]">
              {SEED_PATTERNS.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#777B73]">Topic-Pattern Guides</dt>
            <dd className="mt-1 font-serif text-2xl font-semibold text-[#292D29]">
              {SEED_TOPIC_PATTERNS.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#777B73]">Seeded Problems</dt>
            <dd className="mt-1 font-serif text-2xl font-semibold text-[#292D29]">
              {SEED_QUESTIONS.length}
            </dd>
          </div>
        </dl>
      </section>

      {/* Two Independent Practice Modes */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[#292D29]">Two Independent Practice Modes</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-lg border border-[#E4E1D9] bg-white p-6">
            <div className="mb-3 inline-flex items-center gap-2 rounded bg-[#FBF3EC] px-2.5 py-1 text-xs font-medium text-[#9A5B3D]">
              <Compass className="h-3.5 w-3.5" />
              <span>Mode A</span>
            </div>
            <h3 className="text-lg font-semibold text-[#292D29]">Pattern Recognition Practice</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#777B73]">
              See an unfamiliar problem without its topic or pattern label. Identify the underlying
              data structure and technique first, then reveal why that pattern applies. Recognition
              accuracy is tracked separately from coding completion.
            </p>
            <Link
              href="/pattern-recognition"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#526B55] hover:underline"
            >
              <span>Start recognizing patterns</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-lg border border-[#E4E1D9] bg-white p-6">
            <div className="mb-3 inline-flex items-center gap-2 rounded bg-[#EEF3EE] px-2.5 py-1 text-xs font-medium text-[#3F5742]">
              <Target className="h-3.5 w-3.5" />
              <span>Mode B</span>
            </div>
            <h3 className="text-lg font-semibold text-[#292D29]">Pattern-Specific Practice</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#777B73]">
              Open any Topic-Pattern guide—such as{" "}
              <Link href="/patterns/arrays/two-pointers" className="underline">
                Arrays → Two Pointers
              </Link>{" "}
              or{" "}
              <Link href="/patterns/stacks/monotonic-stack" className="underline">
                Stacks → Monotonic Stack
              </Link>
              —read the C++ template and dry run, then work through its curated LeetCode and
              Codeforces progression.
            </p>
            <Link
              href="/topics/arrays"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#526B55] hover:underline"
            >
              <span>Browse Arrays patterns</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Curriculum Overview */}
      <section className="space-y-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-semibold text-[#292D29]">Curriculum Hierarchy</h2>
          <Link href="/topics" className="text-sm font-medium text-[#526B55] hover:underline">
            View all {SEED_TOPICS.length} topics
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-[#E4E1D9] bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#292D29]">
              <Layers className="h-4 w-4 text-[#526B55]" />
              <span>A. Data Structures ({dsTopics.length})</span>
            </div>
            <ul className="grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2">
              {dsTopics.map((topic) => (
                <li key={topic.id}>
                  <Link
                    href={`/topics/${topic.slug}`}
                    className="block rounded px-2 py-1 text-[#292D29] transition-colors hover:bg-[#F6F5F0] hover:text-[#526B55]"
                  >
                    {topic.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-[#E4E1D9] bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#292D29]">
              <BookOpen className="h-4 w-4 text-[#B8795B]" />
              <span>B. Algorithms & Paradigms ({algoTopics.length})</span>
            </div>
            <ul className="grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2">
              {algoTopics.map((topic) => (
                <li key={topic.id}>
                  <Link
                    href={`/topics/${topic.slug}`}
                    className="block rounded px-2 py-1 text-[#292D29] transition-colors hover:bg-[#F6F5F0] hover:text-[#526B55]"
                  >
                    {topic.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
