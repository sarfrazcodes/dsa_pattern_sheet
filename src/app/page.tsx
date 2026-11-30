import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Compass, Layers, Target } from "lucide-react";
import { SEED_PATTERNS, SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { SEED_QUESTIONS } from "@/lib/seed/questions";
import { JsonLd } from "@/components/seo/JsonLd";
import { LearningMapLazy } from "@/components/three/LearningMapLazy";

export const metadata: Metadata = {
  title: "DSA Nexus — Think in patterns. Solve with precision.",
  description:
    "A structured learning and practice environment for mastering Data Structures and Algorithms through reusable patterns and spoiler-free recognition.",
  alternates: { canonical: "/" },
};

export default function LandingPage() {
  const dsTopics = SEED_TOPICS.filter((t) => t.category === "data_structure");
  const algoTopics = SEED_TOPICS.filter((t) => t.category === "algorithm");

  return (
    <div className="mx-auto max-w-6xl space-y-16 pb-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "DSA Nexus",
          description:
            "A structured learning and practice environment for mastering Data Structures and Algorithms.",
        }}
      />

      {/* Editorial Hero + Interactive 3D Learning Map */}
      <section className="grid items-center gap-10 border-b border-[#DEDCD4] pb-14 pt-4 lg:grid-cols-12">
        <div className="min-w-0 space-y-6 lg:col-span-5">
          <div className="inline-flex items-center gap-2 border-l-2 border-[#B8795B] pl-3 font-mono text-[11px] uppercase tracking-widest text-[#5E6875]">
            <span>Pattern-First DSA Curriculum</span>
          </div>

          <h1 className="text-3xl font-semibold leading-[1.12] text-[#141B27] sm:text-5xl">
            Think in patterns. Solve with precision.
          </h1>

          <p className="text-base leading-relaxed text-[#5E6875]">
            A structured learning and practice environment for mastering Data Structures and
            Algorithms. Separate underlying techniques from individual topics, train pattern
            recognition without spoilers, and track LeetCode &amp; Codeforces mastery.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/topics"
              className="inline-flex items-center gap-2 rounded-[6px] bg-[#141B27] px-5 py-2.5 text-sm font-medium text-[#F2EFE7] transition-colors hover:bg-[#222D3B]"
            >
              <span>Explore DSA Topics</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pattern-recognition"
              className="inline-flex items-center gap-2 rounded-[6px] border border-[#DEDCD4] bg-white px-5 py-2.5 text-sm font-medium text-[#141B27] transition-colors hover:border-[#54718B]"
            >
              <Compass className="h-4 w-4 text-[#B8795B]" />
              <span>Start Pattern Recognition</span>
            </Link>
          </div>

          <dl className="grid grid-cols-3 gap-4 border-t border-[#DEDCD4] pt-5">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[#5E6875]">
                Topics
              </dt>
              <dd className="mt-1 font-serif text-2xl font-semibold text-[#141B27]">
                {SEED_TOPICS.length}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[#5E6875]">
                Patterns
              </dt>
              <dd className="mt-1 font-serif text-2xl font-semibold text-[#141B27]">
                {SEED_PATTERNS.length}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[#5E6875]">
                Problems
              </dt>
              <dd className="mt-1 font-serif text-2xl font-semibold text-[#141B27]">
                {SEED_QUESTIONS.length}
              </dd>
            </div>
          </dl>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <LearningMapLazy heightClass="h-[340px] sm:h-[440px]" />
        </div>
      </section>

      {/* Two Practice Experiences — Editorial Split */}
      <section className="space-y-6">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#54718B]">
            Methodology
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-[#141B27] sm:text-3xl">
            Two independent modes for deliberate practice
          </h2>
        </div>

        <div className="grid gap-8 border-t border-[#DEDCD4] pt-8 md:grid-cols-2">
          <div className="flex flex-col justify-between border-l-2 border-[#B8795B] pl-5">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#B8795B]">
                <Compass className="h-3.5 w-3.5" />
                <span>Mode A · Assessment</span>
              </div>
              <h3 className="mt-2 text-xl font-semibold text-[#141B27]">
                Pattern Recognition Practice
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5E6875]">
                Unfamiliar problems are presented without topic or pattern labels. Commit to a Data
                Structure and Pattern hypothesis first, then reveal recognition clues and the
                canonical link. Accuracy is tracked separately from code completion.
              </p>
            </div>
            <Link
              href="/pattern-recognition"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#141B27] hover:text-[#54718B]"
            >
              <span>Enter Pattern Recognition</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col justify-between border-l-2 border-[#54718B] pl-5">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#54718B]">
                <Target className="h-3.5 w-3.5" />
                <span>Mode B · Mastery</span>
              </div>
              <h3 className="mt-2 text-xl font-semibold text-[#141B27]">
                Pattern-Specific Practice
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5E6875]">
                Open any Topic-Pattern guide—such as{" "}
                <Link href="/patterns/arrays/two-pointers" className="underline decoration-[#DEDCD4] underline-offset-4 hover:decoration-[#54718B]">
                  Arrays → Two Pointers
                </Link>{" "}
                or{" "}
                <Link href="/patterns/graphs/breadth-first-search" className="underline decoration-[#DEDCD4] underline-offset-4 hover:decoration-[#54718B]">
                  Graphs → BFS
                </Link>
                —step through its interactive algorithm visualiser, and work through its ordered
                LeetCode and Codeforces progression.
              </p>
            </div>
            <Link
              href="/patterns/arrays/two-pointers"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#141B27] hover:text-[#54718B]"
            >
              <span>Inspect Two Pointers Guide</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Curriculum Atlas */}
      <section className="space-y-6 border-t border-[#DEDCD4] pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#54718B]">
              Curriculum Index
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[#141B27]">
              {SEED_TOPICS.length} Core Topics · {SEED_TOPIC_PATTERNS.length} Active Guides
            </h2>
          </div>
          <Link href="/topics" className="text-sm font-medium text-[#54718B] hover:underline">
            Explore full curriculum →
          </Link>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-[10px] border border-[#DEDCD4] bg-white p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-[#DEDCD4] pb-3 text-sm font-semibold text-[#141B27]">
              <Layers className="h-4 w-4 text-[#54718B]" />
              <span>Data Structures ({dsTopics.length})</span>
            </div>
            <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 text-sm sm:grid-cols-2">
              {dsTopics.map((topic) => (
                <li key={topic.id}>
                  <Link
                    href={`/topics/${topic.slug}`}
                    className="block rounded-[4px] px-2 py-1 text-[#141B27] transition-colors hover:bg-[#F2EFE7] hover:text-[#54718B]"
                  >
                    {topic.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[10px] border border-[#DEDCD4] bg-white p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-[#DEDCD4] pb-3 text-sm font-semibold text-[#141B27]">
              <BookOpen className="h-4 w-4 text-[#B8795B]" />
              <span>Algorithms &amp; Paradigms ({algoTopics.length})</span>
            </div>
            <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 text-sm sm:grid-cols-2">
              {algoTopics.map((topic) => (
                <li key={topic.id}>
                  <Link
                    href={`/topics/${topic.slug}`}
                    className="block rounded-[4px] px-2 py-1 text-[#141B27] transition-colors hover:bg-[#F2EFE7] hover:text-[#54718B]"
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
