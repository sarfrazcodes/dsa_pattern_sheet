import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { buildOpenGraph, toAbsoluteUrl } from "@/lib/seo/config";
import { loadPublicCompanyDirectory } from "@/lib/supabase/publicPractice";
import { JsonLd } from "@/components/seo/JsonLd";
import { PracticeWorkspace } from "@/components/practice/PracticeWorkspace";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Company-Wise DSA Practice",
  description:
    "Prepare for technical coding interviews with company-wise DSA question collections, verified platform tags, pattern filters, and focused practice sessions.",
  alternates: { canonical: "/practice" },
  openGraph: buildOpenGraph({
    title: "Company-Wise DSA Practice | GrabDSA",
    description:
      "Prepare for coding interviews with curated questions associated with leading technology companies.",
    url: toAbsoluteUrl("/practice"),
  }),
};

export default async function PracticePage() {
  const directory = await loadPublicCompanyDirectory();
  const featuredCompanies = directory.filter((c) => c.questionCount >= 5);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Company-Wise DSA Practice | GrabDSA",
          url: toAbsoluteUrl("/practice"),
          description:
            "Curated Data Structures and Algorithms interview practice organized by company associations, difficulty, topics, and problem-solving patterns.",
        }}
      />
      <Suspense
        fallback={
          <div className="space-y-6 pb-12">
            <header className="border-b border-[var(--border)] pb-5">
              <p className="font-mono text-xs text-[var(--accent)]">
                Company-Wise Interview Preparation · {directory.length} Companies in Database
              </p>
              <h1 className="mt-1 text-[26px] leading-tight text-[var(--text)] sm:text-4xl">
                Practice DSA Questions
              </h1>
              <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Prepare for coding interviews with curated questions from leading technology
                companies. Choose a company or explore the complete question bank.
              </p>
            </header>

            <section aria-label="Company Practice Collections" className="surface-panel rounded-[12px] p-5">
              <h2 className="font-serif text-xl text-[var(--text)]">
                Company Question Collections ({featuredCompanies.length})
              </h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {featuredCompanies.map((entry) => (
                  <li key={entry.company.id}>
                    <Link
                      href={`/practice/${entry.company.slug}`}
                      className="flex items-center justify-between rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
                    >
                      <span>{entry.company.name} Interview Practice</span>
                      <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                        {entry.questionCount}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        }
      >
        <PracticeWorkspace />
      </Suspense>
    </>
  );
}
