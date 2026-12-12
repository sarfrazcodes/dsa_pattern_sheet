import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowRight, ShieldAlert } from "lucide-react";
import {
  buildPatternSubpageMetadata,
  generatePatternHubStaticParams,
  resolvePatternHubData,
} from "@/lib/curriculum/patternHub";
import {
  PatternHubNav,
  PatternSectionFooterNav,
} from "@/components/patterns/PatternHubNav";

export const revalidate = 3600;

export async function generateStaticParams() {
  return generatePatternHubStaticParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topicSlug: string; patternSlug: string }>;
}): Promise<Metadata> {
  const { topicSlug, patternSlug } = await params;
  return buildPatternSubpageMetadata({
    topicSlug,
    patternSlug,
    sectionSlug: "mistakes",
    sectionLabel: "Mistakes & Pitfalls",
    descriptionBuilder: (d) =>
      `Common mistakes, wrong vs fixed C++ examples, edge cases, and when not to use ${d.pattern.name} in ${d.topic.name}.`,
  });
}

export default async function PatternMistakesPage({
  params,
}: {
  params: Promise<{ topicSlug: string; patternSlug: string }>;
}) {
  const { topicSlug, patternSlug } = await params;
  const data = await resolvePatternHubData(topicSlug, patternSlug);
  if (!data) notFound();

  const { topic, tp, pattern, deepContent, extendedGuide } = data;
  const baseHref = `/patterns/${topic.slug}/${tp.slug}`;

  return (
    <article className="space-y-6 pb-12 sm:space-y-8 sm:pb-16">
      <PatternHubNav
        topicSlug={topic.slug}
        topicName={topic.name}
        patternSlug={tp.slug}
        patternName={pattern.name}
        activeSection="mistakes"
        sectionTitle={`${pattern.name} — Mistakes & Pitfalls`}
        sectionSubtitle="When another pattern is better, common implementation bugs, and edge cases to check before submitting."
      />

      {/* When NOT to use it */}
      <section className="surface-panel space-y-4 rounded-[10px] p-5 sm:p-7">
        <h2 className="flex items-center gap-2 text-xl text-[var(--text)] sm:text-2xl">
          <ShieldAlert className="h-5 w-5 text-[var(--accent-secondary)]" />
          <span>When NOT to Use {pattern.name}</span>
        </h2>

        {deepContent ? (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {deepContent.whenNotToUse.map((item) => (
              <div
                key={item.condition}
                className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-4"
              >
                <div className="text-sm font-semibold text-[var(--text)]">{item.condition}</div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  {item.reason}
                </p>
                <Link
                  href={item.alternativeHref}
                  className="mt-2.5 inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  <span>Use {item.alternativeName} instead</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        ) : extendedGuide ? (
          <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
            {extendedGuide.whenNotToUse.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[var(--text-secondary)]">
            Verify that the problem guarantees the structural invariant required by {pattern.name} before committing to it.
          </p>
        )}
      </section>

      {/* Common Mistakes + Wrong vs Fixed C++ */}
      <section className="surface-panel space-y-5 rounded-[10px] p-5 sm:p-7">
        <h2 className="flex items-center gap-2 text-xl text-[var(--text)] sm:text-2xl">
          <AlertTriangle className="h-5 w-5 text-[var(--accent-secondary)]" />
          <span>Common Mistakes &amp; Fixes</span>
        </h2>

        {deepContent ? (
          <div className="space-y-5">
            {deepContent.commonMistakes.map((m) => (
              <div key={m.title} className="space-y-2.5">
                <h3 className="text-base font-semibold text-[var(--text)]">{m.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {m.explanation}
                </p>
                {m.wrongCpp && m.fixedCpp ? (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <pre className="max-w-full overflow-x-auto rounded-[8px] border border-[var(--status-revision-border)] bg-[var(--code-bg)] p-3.5 font-mono text-xs leading-relaxed text-[var(--code-fg)]">
                      <div className="mb-1.5 font-semibold text-[var(--status-revision-fg)]">
                        Wrong
                      </div>
                      <code>{m.wrongCpp}</code>
                    </pre>
                    <pre className="max-w-full overflow-x-auto rounded-[8px] border border-[var(--status-solved-border)] bg-[var(--code-bg)] p-3.5 font-mono text-xs leading-relaxed text-[var(--code-fg)]">
                      <div className="mb-1.5 font-semibold text-[var(--status-solved-fg)]">
                        Fixed
                      </div>
                      <code>{m.fixedCpp}</code>
                    </pre>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
            {tp.commonMistakes.map((mistake) => (
              <li key={mistake} className="leading-relaxed">
                • {mistake}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Edge-Case Checklist */}
      {(deepContent && deepContent.edgeCases.length > 0) ||
      (extendedGuide && extendedGuide.edgeCases.length > 0) ? (
        <section className="surface-panel space-y-3 rounded-[10px] p-5 sm:p-7">
          <h2 className="text-xl text-[var(--text)] sm:text-2xl">Edge-Case Checklist</h2>
          {deepContent ? (
            <ul className="space-y-2 text-sm">
              {deepContent.edgeCases.map((ec) => (
                <li
                  key={ec.label}
                  className="flex flex-col gap-0.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 sm:flex-row sm:gap-2"
                >
                  <span className="shrink-0 font-mono text-xs font-semibold text-[var(--accent)]">
                    {ec.label}:
                  </span>
                  <span className="text-xs text-[var(--text-secondary)] sm:text-sm">
                    {ec.handling}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              {extendedGuide?.edgeCases.map((ec) => (
                <li key={ec}>• {ec}</li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      <PatternSectionFooterNav
        topicSlug={topic.slug}
        patternSlug={tp.slug}
        prev={{ label: "Worked Dry Runs", href: `${baseHref}/dry-runs` }}
        next={{ label: "My Progress", href: `${baseHref}/progress` }}
      />
    </article>
  );
}
