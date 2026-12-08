import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Compass, Layers, Target } from "lucide-react";
import { SEED_QUESTIONS } from "@/lib/seed/questions";
import { loadPublicCurriculum } from "@/lib/supabase/serverCurriculum";
import { toAbsoluteUrl } from "@/lib/seo/config";
import { ALL_CURRICULUM_PATTERNS } from "@/components/three/learningMapData";
import { JsonLd } from "@/components/seo/JsonLd";
import { LearningMapLazy } from "@/components/three/LearningMapLazy";
import { PatternVisualizer } from "@/components/patterns/PatternVisualizer";
import { TopicIllustration } from "@/components/topics/TopicIllustration";

export const revalidate = 300;

export const metadata: Metadata = {
  title: {
    absolute: "GrabDSA | Learn Data Structures and Algorithms",
  },
  description:
    "Learn Data Structures and Algorithms through structured topics, algorithm patterns, C++ explanations, visual learning and curated coding practice.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "GrabDSA | Learn Data Structures and Algorithms",
    description:
      "Learn Data Structures and Algorithms through structured topics, algorithm patterns, C++ explanations, visual learning and curated coding practice.",
    url: "/",
  },
};

export default async function LandingPage() {
  const { topics, patterns, topicPatterns } = await loadPublicCurriculum();
  const hasLivePatterns = patterns.length > 8;
  const displayPatternTotal = hasLivePatterns ? patterns.length : ALL_CURRICULUM_PATTERNS.length;

  const featuredTopics = topics.filter((t) =>
    [
      "arrays",
      "strings",
      "linked-lists",
      "stacks",
      "trees",
      "graphs",
      "dynamic-programming",
      "searching-and-binary-search",
    ].includes(t.slug)
  );

  return (
    <div className="mx-auto max-w-[1520px] space-y-20 pb-20">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "GrabDSA",
          url: toAbsoluteUrl("/"),
          logo: toAbsoluteUrl("/icon"),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "GrabDSA",
          url: toAbsoluteUrl("/"),
          description:
            "Learn Data Structures and Algorithms through structured topics, algorithm patterns, C++ explanations, visual learning and curated coding practice.",
          inLanguage: "en",
        }}
      />

      {/* Hero + Integrated 3D Learning Map */}
      <section className="grid items-center gap-10 border-b border-[var(--border)] pb-16 pt-2 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 space-y-6 lg:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-xs font-medium text-[var(--accent)] shadow-[var(--shadow-subtle)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-secondary)]" />
            <span>Interactive DSA Laboratory</span>
          </div>

          <h1 className="text-3xl leading-[1.1] text-[var(--text)] sm:text-5xl xl:text-[56px]">
            Understand the pattern. Master the problem.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Learn Data Structures and Algorithms through structured lessons, intelligent practice
            and real coding challenges.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/topics"
              className="btn-3d btn-3d-primary w-full px-6 py-3 text-[15px] sm:w-auto"
            >
              <span>Explore Topics</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pattern-recognition"
              className="btn-3d btn-3d-secondary w-full px-6 py-3 text-[15px] sm:w-auto"
            >
              <Compass className="h-4 w-4 text-[var(--accent-secondary)]" />
              <span>Start Pattern Recognition</span>
            </Link>
          </div>

          <dl className="grid grid-cols-3 gap-3 border-t border-[var(--border)] pt-6 sm:gap-6">
            <div>
              <dt className="text-xs font-medium text-[var(--text-secondary)]">Topics</dt>
              <dd className="mt-1 font-serif text-2xl text-[var(--text)] sm:text-3xl">
                {topics.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--text-secondary)]">Shared Patterns</dt>
              <dd className="mt-1 font-serif text-2xl text-[var(--text)] sm:text-3xl">
                {displayPatternTotal}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--text-secondary)]">Curated Problems</dt>
              <dd className="mt-1 font-serif text-2xl text-[var(--text)] sm:text-3xl">
                {SEED_QUESTIONS.length}
              </dd>
            </div>
          </dl>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <LearningMapLazy heightClass="h-[300px] sm:h-[460px] lg:h-[540px]" />
        </div>
      </section>

      {/* Methodology */}
      <section className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-xs font-medium text-[var(--accent)]">01 · Methodology</p>
          <h2 className="mt-2 text-3xl text-[var(--text)]">
            Why separating Topics from Patterns changes how you solve
          </h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-3 lg:col-span-8">
          <div className="surface-panel rounded-[10px] p-6">
            <div className="font-mono text-xs text-[var(--accent-secondary)]">Step 1</div>
            <h3 className="mt-2 text-xl text-[var(--text)]">Anchor in the Topic</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Begin with a foundational Data Structure or Paradigm. Understand its memory layout,
              invariants, and constraints before memorizing tricks.
            </p>
          </div>
          <div className="surface-panel rounded-[10px] p-6">
            <div className="font-mono text-xs text-[var(--accent)]">Step 2</div>
            <h3 className="mt-2 text-xl text-[var(--text)]">See the Shared Pattern</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Two Pointers behaves differently in sorted Arrays than in Linked Lists. Study each
              context side by side without duplicating concepts.
            </p>
          </div>
          <div className="surface-panel rounded-[10px] p-6">
            <div className="font-mono text-xs text-[var(--accent)]">Step 3</div>
            <h3 className="mt-2 text-xl text-[var(--text)]">Diagnose Cold</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              In interviews, nobody tells you which folder a question came from. Train pattern
              recognition blind before writing a single line of code.
            </p>
          </div>
        </div>
      </section>

      {/* Two Independent Practice Modes */}
      <section className="surface-panel rounded-[12px] p-8 lg:p-10">
        <div className="mb-8 max-w-2xl">
          <p className="font-mono text-xs font-medium text-[var(--accent-secondary)]">
            02 · Practice Architecture
          </p>
          <h2 className="mt-2 text-3xl text-[var(--text)]">
            Two independent modes for deliberate training
          </h2>
        </div>

        <div className="grid gap-10 md:grid-cols-2">
          <div className="flex flex-col justify-between border-l-2 border-[var(--accent-secondary)] pl-6">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-secondary)]">
                <Compass className="h-4 w-4" />
                <span>Mode A · Pattern Recognition Practice</span>
              </div>
              <h3 className="mt-2 text-2xl text-[var(--text)]">Diagnose before you solve</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                See an unfamiliar problem without its topic or pattern tag. Commit to a diagnosis,
                reveal the recognition clues and why alternatives fall short, and track your
                identification accuracy separately from code completion.
              </p>
            </div>
            <Link
              href="/pattern-recognition"
              className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)]"
            >
              <span>Start Pattern Recognition</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="flex flex-col justify-between border-l-2 border-[var(--accent)] pl-6">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)]">
                <Target className="h-4 w-4" />
                <span>Mode B · Pattern-Specific Practice</span>
              </div>
              <h3 className="mt-2 text-2xl text-[var(--text)]">Drill one technique to fluency</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                Open any Topic-Pattern tutorial, step through its interactive algorithm visualiser
                and C++ template, then work through an ordered progression of LeetCode and
                Codeforces problems with personal notes and mistake logs.
              </p>
            </div>
            <Link
              href="/patterns/arrays/two-pointers"
              className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)]"
            >
              <span>Explore Two Pointers in Arrays</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured DSA Topics */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-medium text-[var(--accent)]">03 · Curriculum</p>
            <h2 className="mt-1 text-3xl text-[var(--text)]">
              Featured Data Structures &amp; Algorithms
            </h2>
          </div>
          <Link href="/topics" className="text-sm font-semibold text-[var(--accent)] hover:underline">
            View all {topics.length} topics →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredTopics.map((topic) => {
            const liveCount = topicPatterns.filter((tp) => tp.topicId === topic.id).length;
            const fallbackCount = ALL_CURRICULUM_PATTERNS.filter((p) =>
              p.topics.includes(topic.slug)
            ).length;
            const patCount = hasLivePatterns ? liveCount : Math.max(liveCount, fallbackCount);
            return (
              <Link
                key={topic.id}
                href={`/topics/${topic.slug}`}
                className="card-interactive group flex flex-col justify-between rounded-[10px] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <TopicIllustration slug={topic.slug} category={topic.category} />
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {patCount} {patCount === 1 ? "pattern" : "patterns"}
                    </span>
                  </div>
                  <h3 className="mt-3 text-xl text-[var(--text)] group-hover:text-[var(--accent)]">
                    {topic.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {topic.summary}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                  <span>Open module</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Interactive Visualisation Preview */}
      <section className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <p className="font-mono text-xs font-medium text-[var(--accent-secondary)]">
            04 · Interactive Visualisations
          </p>
          <h2 className="text-3xl text-[var(--text)]">
            Step through algorithm invariants, not static walls of text
          </h2>
          <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
            Every pattern guide pairs original technical writing and C++ templates with a
            step-by-step interactive visualiser—watch Two Pointers converge, Sliding Windows
            contract, and Monotonic Stacks resolve boundaries.
          </p>
          <Link
            href="/patterns/arrays/sliding-window"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            <BookOpen className="h-4 w-4" />
            <span>Try Sliding Window in Arrays</span>
          </Link>
        </div>
        <div className="lg:col-span-7">
          <PatternVisualizer patternId="p-two-pointers" />
        </div>
      </section>

      {/* Final CTA */}
      <section className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-elevated)] p-8 shadow-[var(--shadow-subtle)] lg:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
              <Layers className="h-4 w-4" />
              <span>Automatic Derived Progress</span>
            </div>
            <h2 className="text-3xl text-[var(--text)]">
              Every solved question updates your Topic, Pattern, and Revision metrics automatically.
            </h2>
            <p className="max-w-2xl text-[15px] leading-relaxed text-[var(--text-secondary)]">
              Secondary pattern tags let you discover cross-cutting techniques without ever
              double-counting a problem in your topic totals.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Link href="/topics" className="btn-3d btn-3d-primary px-5 py-3 text-sm">
              Explore Topics
            </Link>
            <Link href="/dashboard" className="btn-3d btn-3d-secondary px-5 py-3 text-sm">
              Open Workspace
            </Link>
          </div>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--text-secondary)]">
        <div>
          <strong className="font-semibold text-[var(--text)]">GrabDSA</strong> — Structured Data
          Structures &amp; Algorithms Pattern Laboratory.
        </div>
        <nav aria-label="Footer Links" className="flex flex-wrap items-center gap-5">
          <Link href="/topics" className="hover:text-[var(--accent)] hover:underline">
            Explore Topics
          </Link>
          <Link href="/pattern-recognition" className="hover:text-[var(--accent)] hover:underline">
            Pattern Recognition
          </Link>
          <Link href="/questions" className="hover:text-[var(--accent)] hover:underline">
            Question Bank
          </Link>
          <Link href="/sitemap" className="hover:text-[var(--accent)] hover:underline">
            Curriculum Sitemap
          </Link>
        </nav>
      </footer>
    </div>
  );
}
