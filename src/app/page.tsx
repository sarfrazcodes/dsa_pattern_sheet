import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Compass, Layers, Target } from "lucide-react";
import { loadPublicCurriculum } from "@/lib/supabase/serverCurriculum";
import { buildOpenGraph, toAbsoluteUrl, toHomeRootUrl } from "@/lib/seo/config";
import { FOUNDER_PROFILE } from "@/config/founder";
import { ALL_CURRICULUM_PATTERNS } from "@/components/three/learningMapData";
import { HeroCurriculumStats } from "@/components/home/HeroCurriculumStats";
import { NINE_MAIN_CURRICULUM_GROUPS } from "@/domain/curriculumHierarchy";
import { JsonLd } from "@/components/seo/JsonLd";
import { LearningMapLazy } from "@/components/three/LearningMapLazy";
import { PatternVisualizer } from "@/components/patterns/PatternVisualizer";
import { TopicIllustration } from "@/components/topics/TopicIllustration";
import { ExpandableText } from "@/components/ui/ExpandableText";

export const revalidate = 60;

export const metadata: Metadata = {
  title: {
    absolute: "GrabDSA | Learn Data Structures and Algorithms",
  },
  description:
    "Learn Data Structures and Algorithms through structured topics, algorithm patterns, C++ explanations, visual learning and curated coding practice.",
  alternates: { canonical: "/" },
  openGraph: buildOpenGraph({
    title: "GrabDSA | Learn Data Structures and Algorithms",
    description:
      "Learn Data Structures and Algorithms through structured topics, algorithm patterns, C++ explanations, visual learning and curated coding practice.",
    url: "/",
  }),
};

export default async function LandingPage() {
  const { topics, patterns, topicPatterns, questionCount } = await loadPublicCurriculum();
  const hasLivePatterns = patterns.length > 8;
  const displayPatternTotal = hasLivePatterns ? patterns.length : ALL_CURRICULUM_PATTERNS.length;
  const homeRoot = toHomeRootUrl();
  const founderSameAs = [
    FOUNDER_PROFILE.portfolioUrl,
    FOUNDER_PROFILE.linkedinUrl,
    FOUNDER_PROFILE.instagramUrl,
    FOUNDER_PROFILE.youtubeUrl,
  ].filter((u): u is string => Boolean(u));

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
    <div className="mx-auto max-w-[1520px] space-y-10 pb-10 sm:space-y-16 sm:pb-16 lg:space-y-20 lg:pb-20">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          "@id": `${homeRoot}#organization`,
          name: "GrabDSA",
          alternateName: "Grab DSA",
          url: homeRoot,
          logo: {
            "@type": "ImageObject",
            url: toAbsoluteUrl("/apple-icon"),
            width: 180,
            height: 180,
          },
          founder: {
            "@type": "Person",
            name: FOUNDER_PROFILE.name,
            ...(FOUNDER_PROFILE.portfolioUrl ? { url: FOUNDER_PROFILE.portfolioUrl } : {}),
            ...(founderSameAs.length > 0 ? { sameAs: founderSameAs } : {}),
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${homeRoot}#website`,
          name: "GrabDSA",
          alternateName: "Grab DSA",
          url: homeRoot,
          description:
            "Learn Data Structures and Algorithms through structured topics, algorithm patterns, C++ explanations, visual learning and curated coding practice.",
          inLanguage: "en",
          publisher: {
            "@id": `${homeRoot}#organization`,
          },
        }}
      />

      {/* Hero + Integrated 3D Learning Map */}
      <section className="grid grid-cols-1 items-center gap-6 border-b border-[var(--border)] pb-8 pt-1 sm:gap-10 sm:pb-14 sm:pt-2 lg:grid-cols-12 lg:gap-12 lg:pb-16">
        <div className="min-w-0 space-y-4 sm:space-y-6 lg:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--accent)] shadow-[var(--shadow-subtle)] sm:px-3.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-secondary)]" />
            <span>Free, pattern-first DSA practice</span>
          </div>

          <h1 className="text-3xl leading-[1.1] text-[var(--text)] sm:text-5xl xl:text-[60px]">
            Understand the pattern. Master the problem.
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Learn Data Structures and Algorithms through structured lessons, intelligent practice
            and real coding challenges.
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1 sm:gap-3 sm:pt-2">
            <Link
              href="/topics"
              className="btn-3d btn-3d-primary min-h-[46px] w-full px-5 py-2.5 text-[15px] sm:w-auto sm:px-6 sm:py-3"
            >
              <span>Explore Topics</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pattern-recognition"
              className="btn-3d btn-3d-secondary min-h-[46px] w-full px-5 py-2.5 text-[15px] sm:w-auto sm:px-6 sm:py-3"
            >
              <Compass className="h-4 w-4 text-[var(--accent-secondary)]" />
              <span>Start Pattern Recognition</span>
            </Link>
          </div>

          <HeroCurriculumStats
            initialCoreAreaCount={NINE_MAIN_CURRICULUM_GROUPS.length}
            initialTopicCount={topics.length}
            initialPatternCount={displayPatternTotal}
            initialQuestionCount={questionCount}
          />

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--text-secondary)]">
            <span className="font-mono font-medium text-[var(--text)]">Start here:</span>
            <Link href="/topics/arrays" className="font-medium text-[var(--accent)] hover:underline">
              Beginner path →
            </Link>
            <Link href="/practice" className="font-medium text-[var(--accent)] hover:underline">
              Interview in 4 weeks →
            </Link>
            <Link
              href="/pattern-recognition"
              className="font-medium text-[var(--accent)] hover:underline"
            >
              Pattern drills →
            </Link>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <LearningMapLazy heightClass="h-[300px] sm:h-[460px] lg:h-[540px]" />
        </div>
      </section>

      {/* Methodology */}
      <section className="grid grid-cols-1 gap-6 sm:gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-xs font-medium text-[var(--accent)]">01 · How it works</p>
          <h2 className="mt-1.5 text-2xl text-[var(--text)] sm:mt-2 sm:text-3xl">
            Learn the structure first. Then learn the tricks that work across it.
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-6 lg:col-span-8">
          <div className="surface-panel rounded-[10px] p-4 sm:p-6">
            <div className="font-mono text-xs text-[var(--accent-secondary)]">Step 1</div>
            <h3 className="mt-1.5 text-lg text-[var(--text)] sm:mt-2 sm:text-xl">Start with the topic</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:mt-2 sm:text-sm">
              Pick a data structure or algorithm track. See how it stores data and what operations
              are fast before memorizing solutions.
            </p>
          </div>
          <div className="surface-panel rounded-[10px] p-4 sm:p-6">
            <div className="font-mono text-xs text-[var(--accent)]">Step 2</div>
            <h3 className="mt-1.5 text-lg text-[var(--text)] sm:mt-2 sm:text-xl">Reuse the pattern</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:mt-2 sm:text-sm">
              Two Pointers works differently on sorted arrays than on linked lists. Compare how
              the same idea adapts across topics.
            </p>
          </div>
          <div className="surface-panel rounded-[10px] p-4 sm:p-6">
            <div className="font-mono text-xs text-[var(--accent)]">Step 3</div>
            <h3 className="mt-1.5 text-lg text-[var(--text)] sm:mt-2 sm:text-xl">Guess the pattern first</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:mt-2 sm:text-sm">
              In interviews, nobody tells you which topic a question comes from. Practise
              spotting the pattern from constraints before you code.
            </p>
          </div>
        </div>
      </section>

      {/* Two Independent Practice Modes */}
      <section className="surface-panel rounded-[12px] p-5 sm:p-8 lg:p-10">
        <div className="mb-5 max-w-2xl sm:mb-8">
          <p className="font-mono text-xs font-medium text-[var(--accent-secondary)]">
            02 · Two ways to practise
          </p>
          <h2 className="mt-1.5 text-2xl text-[var(--text)] sm:mt-2 sm:text-3xl">
            Train pattern spotting and coding separately
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:gap-10 md:grid-cols-2">
          <div className="flex flex-col justify-between border-l-2 border-[var(--accent-secondary)] pl-4 sm:pl-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-secondary)] sm:text-sm">
                <Compass className="h-4 w-4" />
                <span>Mode A · Pattern Recognition</span>
              </div>
              <h3 className="mt-1.5 text-xl text-[var(--text)] sm:mt-2 sm:text-2xl">Guess the pattern first</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-3 sm:text-[15px]">
                Read a short problem statement and visual without its topic tag. Pick the pattern
                you think fits, see why alternatives fail, and track your accuracy.
              </p>
            </div>
            <Link
              href="/pattern-recognition"
              className="group mt-4 inline-flex min-h-[36px] items-center gap-2 text-sm font-semibold text-[var(--accent)] sm:mt-6"
            >
              <span>Start Pattern Recognition</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="flex flex-col justify-between border-l-2 border-[var(--accent)] pl-4 sm:pl-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent)] sm:text-sm">
                <Target className="h-4 w-4" />
                <span>Mode B · Pattern-Specific Practice</span>
              </div>
              <h3 className="mt-1.5 text-xl text-[var(--text)] sm:mt-2 sm:text-2xl">Drill one technique to fluency</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-3 sm:text-[15px]">
                Open any Topic-Pattern tutorial, step through its interactive algorithm visualiser
                and C++ template, then work through an ordered progression of LeetCode, Codeforces,
                and GeeksforGeeks problems with personal notes and mistake logs.
              </p>
            </div>
            <Link
              href="/patterns/arrays/two-pointers"
              className="group mt-4 inline-flex min-h-[36px] items-center gap-2 text-sm font-semibold text-[var(--accent)] sm:mt-6"
            >
              <span>Explore Two Pointers in Arrays</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured DSA Topics */}
      <section className="space-y-4 sm:space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
          <div>
            <p className="font-mono text-xs font-medium text-[var(--accent)]">03 · Curriculum</p>
            <h2 className="mt-1 text-2xl text-[var(--text)] sm:text-3xl">
              Featured Data Structures &amp; Algorithms
            </h2>
          </div>
          <Link href="/topics" className="text-sm font-semibold text-[var(--accent)] hover:underline">
            View all {topics.length} topics →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {featuredTopics.map((topic) => {
            const liveCount = topicPatterns.filter((tp) => tp.topicId === topic.id).length;
            const fallbackCount = ALL_CURRICULUM_PATTERNS.filter((p) =>
              p.topics.includes(topic.slug)
            ).length;
            const patCount = hasLivePatterns ? liveCount : Math.max(liveCount, fallbackCount);
            return (
              <div
                key={topic.id}
                className="card-interactive group relative flex min-w-0 flex-col justify-between rounded-[10px] p-4 sm:p-5"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <TopicIllustration slug={topic.slug} category={topic.category} />
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {patCount} {patCount === 1 ? "pattern" : "patterns"}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-lg text-[var(--text)] group-hover:text-[var(--accent)] sm:mt-3 sm:text-xl">
                    <Link
                      href={`/topics/${topic.slug}`}
                      className="after:absolute after:inset-0 focus:outline-none"
                    >
                      {topic.name}
                    </Link>
                  </h3>
                  <ExpandableText
                    text={topic.summary}
                    threshold={95}
                    clampClass="line-clamp-2 sm:line-clamp-none"
                    className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:mt-2 sm:text-sm"
                  />
                </div>
                <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] sm:mt-4">
                  <span>Open module</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Visualisation Preview */}
      <section className="grid grid-cols-1 items-center gap-6 sm:gap-10 lg:grid-cols-12">
        <div className="space-y-3 sm:space-y-4 lg:col-span-5">
          <p className="font-mono text-xs font-medium text-[var(--accent-secondary)]">
            04 · Visualisations
          </p>
          <h2 className="text-2xl text-[var(--text)] sm:text-3xl">
            Watch the pointers move, not just static code
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            Each pattern guide pairs clear explanations and C++17 templates with an interactive
            visualiser—watch Two Pointers converge, Sliding Windows shrink, and Monotonic Stacks
            pop elements.
          </p>
          <Link
            href="/patterns/arrays/sliding-window"
            className="inline-flex min-h-[36px] items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            <BookOpen className="h-4 w-4" />
            <span>Try Sliding Window in Arrays</span>
          </Link>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <PatternVisualizer patternId="p-two-pointers" />
        </div>
      </section>

      {/* Final CTA */}
      <section className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-elevated)] p-5 shadow-[var(--shadow-subtle)] sm:p-8 lg:p-12">
        <div className="grid grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-12">
          <div className="space-y-2.5 sm:space-y-3 lg:col-span-8">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
              <Layers className="h-4 w-4" />
              <span>Your progress updates itself</span>
            </div>
            <h2 className="text-2xl text-[var(--text)] sm:text-3xl">
              Mark a problem solved once—topics, patterns, and revision stay in sync.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
              Secondary pattern tags help you spot related techniques without double-counting any
              problem in your topic totals.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3 lg:col-span-4 lg:justify-end">
            <Link href="/topics" className="btn-3d btn-3d-primary min-h-[44px] justify-center px-4 py-2.5 text-sm sm:px-5 sm:py-3">
              Explore Topics
            </Link>
            <Link href="/dashboard" className="btn-3d btn-3d-secondary min-h-[44px] justify-center px-4 py-2.5 text-sm sm:px-5 sm:py-3">
              Open Workspace
            </Link>
          </div>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--text-secondary)]">
        <div>
          <strong className="font-semibold text-[var(--text)]">GrabDSA</strong> — Data Structures
          &amp; Algorithms by patterns.
        </div>
        <nav aria-label="Footer Links" className="flex flex-wrap items-center gap-5">
          <Link href="/topics" className="hover:text-[var(--accent)] hover:underline">
            Explore Topics
          </Link>
          <Link href="/practice" className="hover:text-[var(--accent)] hover:underline">
            Company Practice
          </Link>
          <Link href="/pattern-recognition" className="hover:text-[var(--accent)] hover:underline">
            Pattern Recognition
          </Link>
          <Link href="/questions" className="hover:text-[var(--accent)] hover:underline">
            Question Bank
          </Link>
          <Link href="/about" className="hover:text-[var(--accent)] hover:underline">
            About GrabDSA
          </Link>
          <Link href="/sitemap" className="hover:text-[var(--accent)] hover:underline">
            Curriculum Sitemap
          </Link>
        </nav>
      </footer>
    </div>
  );
}
