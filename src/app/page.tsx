import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Compass, Layers, Target } from "lucide-react";
import { SEED_PATTERNS, SEED_TOPIC_PATTERNS, SEED_TOPICS } from "@/lib/seed/curriculum";
import { SEED_QUESTIONS } from "@/lib/seed/questions";
import { JsonLd } from "@/components/seo/JsonLd";
import { LearningMapLazy } from "@/components/three/LearningMapLazy";
import { PatternVisualizer } from "@/components/patterns/PatternVisualizer";

export const metadata: Metadata = {
  title: "DSA Nexus — Understand the pattern. Master the problem.",
  description:
    "Learn Data Structures and Algorithms through structured lessons, intelligent practice and real coding challenges.",
  alternates: { canonical: "/" },
};

export default function LandingPage() {
  const featuredTopics = SEED_TOPICS.filter((t) =>
    ["arrays", "strings", "linked-lists", "stacks", "trees", "graphs", "dynamic-programming", "searching-and-binary-search"].includes(
      t.slug
    )
  );

  return (
    <div className="mx-auto max-w-[1520px] space-y-20 pb-20">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "DSA Nexus",
          description:
            "Learn Data Structures and Algorithms through structured lessons, intelligent practice and real coding challenges.",
        }}
      />

      {/* 1. Commanding Hero + Large Interactive 3D Learning Map */}
      <section className="grid items-center gap-10 border-b border-[#E3E1D8] pb-16 pt-2 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 space-y-6 lg:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E3E1D8] bg-white px-3.5 py-1 text-xs font-medium text-[#456454]">
            <span className="h-2 w-2 rounded-full bg-[#B77B57]" />
            <span>Interactive DSA Laboratory</span>
          </div>

          <h1 className="text-4xl leading-[1.08] text-[#202922] sm:text-5xl xl:text-[56px]">
            Understand the pattern. Master the problem.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#68716A] sm:text-lg">
            Learn Data Structures and Algorithms through structured lessons, intelligent practice
            and real coding challenges.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/topics"
              className="inline-flex items-center gap-2 rounded-[8px] bg-[#263F34] px-6 py-3 text-[15px] font-medium text-[#F4F3EE] transition-colors hover:bg-[#456454]"
            >
              <span>Explore Topics</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pattern-recognition"
              className="inline-flex items-center gap-2 rounded-[8px] border border-[#E3E1D8] bg-white px-6 py-3 text-[15px] font-medium text-[#202922] transition-colors hover:border-[#456454]"
            >
              <Compass className="h-4 w-4 text-[#B77B57]" />
              <span>Start Pattern Recognition</span>
            </Link>
          </div>

          <dl className="grid grid-cols-3 gap-6 border-t border-[#E3E1D8] pt-6">
            <div>
              <dt className="text-xs font-medium text-[#68716A]">Topics</dt>
              <dd className="mt-1 font-serif text-3xl text-[#202922]">{SEED_TOPICS.length}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#68716A]">Shared Patterns</dt>
              <dd className="mt-1 font-serif text-3xl text-[#202922]">{SEED_PATTERNS.length}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#68716A]">Curated Problems</dt>
              <dd className="mt-1 font-serif text-3xl text-[#202922]">{SEED_QUESTIONS.length}</dd>
            </div>
          </dl>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <LearningMapLazy heightClass="h-[380px] sm:h-[480px] lg:h-[540px]" />
        </div>
      </section>

      {/* 2. Learning Methodology */}
      <section className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-xs font-medium text-[#456454]">01 · Methodology</p>
          <h2 className="mt-2 text-3xl text-[#202922]">
            Why separating Topics from Patterns changes how you solve
          </h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-3 lg:col-span-8">
          <div className="rounded-[10px] border border-[#E3E1D8] bg-white p-6">
            <div className="font-mono text-xs text-[#B77B57]">Step 1</div>
            <h3 className="mt-2 text-xl text-[#202922]">Anchor in the Topic</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#68716A]">
              Begin with a foundational Data Structure or Paradigm. Understand its memory layout,
              invariants, and constraints before memorizing tricks.
            </p>
          </div>
          <div className="rounded-[10px] border border-[#E3E1D8] bg-white p-6">
            <div className="font-mono text-xs text-[#456454]">Step 2</div>
            <h3 className="mt-2 text-xl text-[#202922]">See the Shared Pattern</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#68716A]">
              Two Pointers behaves differently in sorted Arrays than in Linked Lists. Study each
              context side by side without duplicating concepts.
            </p>
          </div>
          <div className="rounded-[10px] border border-[#E3E1D8] bg-white p-6">
            <div className="font-mono text-xs text-[#263F34]">Step 3</div>
            <h3 className="mt-2 text-xl text-[#202922]">Diagnose Cold</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#68716A]">
              In interviews, nobody tells you which folder a question came from. Train pattern
              recognition blind before writing a single line of code.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Two Independent Practice Modes */}
      <section className="rounded-[12px] border border-[#E3E1D8] bg-white p-8 lg:p-10">
        <div className="mb-8 max-w-2xl">
          <p className="font-mono text-xs font-medium text-[#B77B57]">02 · Practice Architecture</p>
          <h2 className="mt-2 text-3xl text-[#202922]">Two independent modes for deliberate training</h2>
        </div>

        <div className="grid gap-10 md:grid-cols-2">
          <div className="flex flex-col justify-between border-l-2 border-[#B77B57] pl-6">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#B77B57]">
                <Compass className="h-4 w-4" />
                <span>Mode A · Pattern Recognition Practice</span>
              </div>
              <h3 className="mt-2 text-2xl text-[#202922]">Diagnose before you solve</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#68716A]">
                See an unfamiliar problem without its topic or pattern tag. Commit to a diagnosis,
                reveal the recognition clues and why alternatives fall short, and track your
                identification accuracy separately from code completion.
              </p>
            </div>
            <Link
              href="/pattern-recognition"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#263F34] hover:text-[#456454]"
            >
              <span>Start Pattern Recognition</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-col justify-between border-l-2 border-[#456454] pl-6">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#456454]">
                <Target className="h-4 w-4" />
                <span>Mode B · Pattern-Specific Practice</span>
              </div>
              <h3 className="mt-2 text-2xl text-[#202922]">Drill one technique to fluency</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#68716A]">
                Open any Topic-Pattern tutorial, step through its interactive algorithm visualiser
                and C++ template, then work through an ordered progression of LeetCode and
                Codeforces problems with personal notes and mistake logs.
              </p>
            </div>
            <Link
              href="/patterns/arrays/two-pointers"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#263F34] hover:text-[#456454]"
            >
              <span>Explore Two Pointers in Arrays</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Featured DSA Topics */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-medium text-[#456454]">03 · Curriculum</p>
            <h2 className="mt-1 text-3xl text-[#202922]">Featured Data Structures &amp; Algorithms</h2>
          </div>
          <Link href="/topics" className="text-sm font-semibold text-[#263F34] hover:underline">
            View all {SEED_TOPICS.length} topics →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredTopics.map((topic) => {
            const patCount = SEED_TOPIC_PATTERNS.filter((tp) => tp.topicId === topic.id).length;
            return (
              <Link
                key={topic.id}
                href={`/topics/${topic.slug}`}
                className="group flex flex-col justify-between rounded-[10px] border border-[#E3E1D8] bg-white p-5 transition-colors hover:border-[#456454]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#68716A]">
                    <span>{topic.category === "data_structure" ? "Data Structure" : "Algorithm"}</span>
                    <span className="font-mono">{patCount} patterns</span>
                  </div>
                  <h3 className="mt-2 text-xl text-[#202922] group-hover:text-[#263F34]">
                    {topic.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#68716A]">{topic.summary}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#456454]">
                  <span>Open module</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Interactive Pattern Exploration Preview */}
      <section className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <p className="font-mono text-xs font-medium text-[#B77B57]">
            04 · Interactive Visualisations
          </p>
          <h2 className="text-3xl text-[#202922]">
            Step through algorithm invariants, not static walls of text
          </h2>
          <p className="text-[15px] leading-relaxed text-[#68716A]">
            Every pattern guide pairs original technical writing and C++ templates with a
            step-by-step interactive visualiser—watch Two Pointers converge, Sliding Windows
            contract, and Monotonic Stacks resolve boundaries.
          </p>
          <Link
            href="/patterns/arrays/sliding-window"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#263F34] hover:underline"
          >
            <BookOpen className="h-4 w-4 text-[#456454]" />
            <span>Try Sliding Window in Arrays</span>
          </Link>
        </div>
        <div className="lg:col-span-7">
          <PatternVisualizer patternId="p-two-pointers" />
        </div>
      </section>

      {/* 6. Learning Progress Explanation + Final CTA */}
      <section className="rounded-[12px] bg-[#263F34] p-8 text-[#F4F3EE] lg:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[#A6B4A2]">
              <Layers className="h-4 w-4" />
              <span>Automatic Derived Progress</span>
            </div>
            <h2 className="text-3xl text-[#F4F3EE]">
              Every solved question updates your Topic, Pattern, and Revision metrics automatically.
            </h2>
            <p className="max-w-2xl text-[15px] leading-relaxed text-[#F4F3EE]/80">
              Secondary pattern tags let you discover cross-cutting techniques without ever
              double-counting a problem in your topic totals. Ready to start?
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Link
              href="/topics"
              className="rounded-[8px] bg-[#F4F3EE] px-5 py-3 text-sm font-semibold text-[#202922] transition-colors hover:bg-white"
            >
              Explore Topics
            </Link>
            <Link
              href="/dashboard"
              className="rounded-[8px] border border-[#A6B4A2]/50 px-5 py-3 text-sm font-semibold text-[#F4F3EE] transition-colors hover:bg-[#456454]"
            >
              Open Workspace
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
