import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { loadPublicCurriculum } from "@/lib/supabase/serverCurriculum";
import { loadPublicCompanyDirectory } from "@/lib/supabase/publicPractice";
import { NINE_MAIN_CURRICULUM_GROUPS } from "@/domain/curriculumHierarchy";
import { toAbsoluteUrl } from "@/lib/seo/config";
import { JsonLd } from "@/components/seo/JsonLd";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "HTML Sitemap — All Topics & Pattern Guides",
  description:
    "Browse the complete GrabDSA curriculum index: all 9 core tracks, 25 Data Structures & Algorithms topics, pattern learning guides, and practice pages.",
  alternates: { canonical: "/sitemap" },
};

export default async function HtmlSitemapPage() {
  const [{ topics, patterns, topicPatterns }, companies] = await Promise.all([
    loadPublicCurriculum(),
    loadPublicCompanyDirectory(),
  ]);
  const indexableCompanies = companies.filter((c) => c.questionCount >= 5 && c.company.slug);
  const topicById = new Map(topics.map((t) => [t.id, t]));
  const patternById = new Map(patterns.map((p) => [p.id, p]));

  return (
    <div className="space-y-10 pb-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: toAbsoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "Sitemap", item: toAbsoluteUrl("/sitemap") },
          ],
        }}
      />

      <header className="border-b border-[var(--border)] pb-6">
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[var(--text-secondary)]">
          <Link href="/" className="hover:text-[var(--text)]">
            Home
          </Link>{" "}
          / <span className="text-[var(--text)]">HTML Sitemap</span>
        </nav>
        <h1 className="text-4xl text-[var(--text)]">GrabDSA Curriculum Sitemap</h1>
        <p className="mt-2 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)]">
          Complete directory of all public Data Structures, Algorithms, Pattern Guides, and
          Practice Libraries on GrabDSA.
        </p>
      </header>

      <section className="surface-panel rounded-[10px] p-6">
        <h2 className="text-2xl text-[var(--text)]">Core Learning Pages</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <li>
            <Link href="/" className="text-sm font-medium text-[var(--accent)] hover:underline">
              GrabDSA Homepage
            </Link>
          </li>
          <li>
            <Link
              href="/topics"
              className="text-sm font-medium text-[var(--accent)] hover:underline"
            >
              Explore All {topics.length} Topics
            </Link>
          </li>
          <li>
            <Link
              href="/pattern-recognition"
              className="text-sm font-medium text-[var(--accent)] hover:underline"
            >
              Pattern Recognition Training
            </Link>
          </li>
          <li>
            <Link
              href="/practice"
              className="text-sm font-medium text-[var(--accent)] hover:underline"
            >
              Company-Wise Practice
            </Link>
          </li>
          <li>
            <Link
              href="/questions"
              className="text-sm font-medium text-[var(--accent)] hover:underline"
            >
              Curated Question Bank
            </Link>
          </li>
          <li>
            <Link
              href="/about"
              className="text-sm font-medium text-[var(--accent)] hover:underline"
            >
              About GrabDSA &amp; Founder
            </Link>
          </li>
        </ul>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl text-[var(--text)]">
          All {topics.length} Topics &amp; {topicPatterns.length} Pattern Learning Guides
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          {topics.map((topic) => {
            const tps = topicPatterns
              .filter((tp) => tp.topicId === topic.id)
              .sort((a, b) => a.displayOrder - b.displayOrder);
            return (
              <div key={topic.id} className="surface-panel rounded-[10px] p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <Link
                    href={`/topics/${topic.slug}`}
                    className="font-serif text-xl text-[var(--text)] hover:text-[var(--accent)] hover:underline"
                  >
                    {topic.name}
                  </Link>
                  <span className="font-mono text-xs text-[var(--text-secondary)]">
                    {tps.length} {tps.length === 1 ? "guide" : "guides"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{topic.summary}</p>
                {tps.length > 0 ? (
                  <ul className="mt-3 space-y-1.5 border-t border-[var(--border)] pt-3">
                    {tps.map((tp) => {
                      const pat = patternById.get(tp.patternId);
                      const parentTopic = topicById.get(tp.topicId);
                      return (
                        <li key={tp.id}>
                          <Link
                            href={`/patterns/${parentTopic?.slug ?? topic.slug}/${tp.slug}`}
                            className="text-xs font-medium text-[var(--accent)] hover:underline"
                          >
                            {pat?.name ?? tp.slug} in {topic.name}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <section className="surface-panel rounded-[10px] p-6">
        <h2 className="text-xl text-[var(--text)]">
          Company-Wise Interview Practice ({indexableCompanies.length} Companies)
        </h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Curated company question collections with verified platform tags and interview reports.
        </p>
        <ul className="mt-4 grid gap-2.5 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {indexableCompanies.map((entry) => (
            <li key={entry.company.id}>
              <Link
                href={`/practice/${entry.company.slug}`}
                className="flex items-center justify-between gap-2 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span className="truncate">{entry.company.name}</span>
                <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                  {entry.questionCount}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="surface-panel rounded-[10px] p-6">
        <h2 className="text-xl text-[var(--text)]">9-Track Roadmap Overview</h2>
        <ol className="mt-3 grid gap-2 text-sm text-[var(--text-secondary)] sm:grid-cols-2 lg:grid-cols-3">
          {NINE_MAIN_CURRICULUM_GROUPS.map((g) => (
            <li key={g.slug}>
              <Link
                href={g.primaryTopicSlug ? `/topics/${g.primaryTopicSlug}` : "/topics"}
                className="hover:text-[var(--accent)] hover:underline"
              >
                {g.numberLabel}. {g.name}
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
