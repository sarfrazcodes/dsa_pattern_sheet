import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buildOpenGraph, toAbsoluteUrl } from "@/lib/seo/config";
import {
  loadPublicCompanyDirectory,
  loadPublicCompanyPracticeDetail,
} from "@/lib/supabase/publicPractice";
import { JsonLd } from "@/components/seo/JsonLd";
import { PracticeWorkspace } from "@/components/practice/PracticeWorkspace";

export const revalidate = 3600;

interface CompanyPracticePageProps {
  params: Promise<{ companySlug: string }>;
}

export async function generateStaticParams() {
  const dir = await loadPublicCompanyDirectory();
  return dir
    .filter((entry) => entry.questionCount >= 5)
    .map((entry) => ({ companySlug: entry.company.slug }));
}

export async function generateMetadata({
  params,
}: CompanyPracticePageProps): Promise<Metadata> {
  const { companySlug } = await params;
  const data = await loadPublicCompanyPracticeDetail(companySlug);
  if (!data) {
    return {
      title: "Company Practice Not Found",
      robots: { index: false, follow: false },
    };
  }

  const count = data.questions.length;
  const rawTitle = `${data.company.name} Interview Practice (${count} Questions)`;
  const ogTitle = `${rawTitle} | GrabDSA`;
  const description = `Practise ${count} Data Structures and Algorithms questions associated with ${data.company.name}, filtered by difficulty, topic, pattern, and evidence level.`;

  return {
    title: rawTitle,
    description,
    alternates: { canonical: `/practice/${data.company.slug}` },
    openGraph: buildOpenGraph({
      title: ogTitle,
      description,
      url: toAbsoluteUrl(`/practice/${data.company.slug}`),
    }),
  };
}

export default async function CompanyPracticePage({ params }: CompanyPracticePageProps) {
  const { companySlug } = await params;
  const data = await loadPublicCompanyPracticeDetail(companySlug);
  if (!data || data.questions.length === 0) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: toAbsoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "Practice", item: toAbsoluteUrl("/practice") },
            {
              "@type": "ListItem",
              position: 3,
              name: `${data.company.name} Interview Practice`,
              item: toAbsoluteUrl(`/practice/${data.company.slug}`),
            },
          ],
        }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-[var(--text-secondary)]">
        <Link href="/" className="hover:text-[var(--text)]">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/practice" className="hover:text-[var(--text)]">
          Practice
        </Link>{" "}
        / <span className="text-[var(--text)]">{data.company.name}</span>
      </nav>

      <Suspense
        fallback={
          <div className="space-y-6 pb-12">
            <header className="border-b border-[var(--border)] pb-5">
              <p className="font-mono text-xs text-[var(--accent)]">
                Company-Wise Interview Preparation
              </p>
              <h1 className="mt-1 text-[26px] leading-tight text-[var(--text)] sm:text-4xl">
                {data.company.name} Interview Practice
              </h1>
              <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Practise {data.questions.length} Data Structures and Algorithms questions associated
                with {data.company.name}, filtered by difficulty, topic, pattern, and evidence
                level.
              </p>
            </header>

            <section className="surface-panel rounded-[12px] p-5">
              <h2 className="font-serif text-lg text-[var(--text)]">
                Sample {data.company.name} Questions ({data.questions.length} Total)
              </h2>
              <ul className="mt-3 divide-y divide-[var(--border)] text-xs">
                {data.questions.slice(0, 20).map((q) => (
                  <li key={q.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="font-medium text-[var(--text)]">{q.title}</span>
                    <span className="shrink-0 font-mono text-[11px] capitalize text-[var(--text-secondary)]">
                      {q.platform} · {q.difficulty}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="surface-panel rounded-[12px] p-5">
              <h2 className="font-serif text-lg text-[var(--text)]">Explore Other Companies</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {data.directory
                  .filter((d) => d.questionCount >= 5 && d.company.slug !== data.company.slug)
                  .slice(0, 12)
                  .map((d) => (
                    <Link
                      key={d.company.id}
                      href={`/practice/${d.company.slug}`}
                      className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
                    >
                      {d.company.name} ({d.questionCount})
                    </Link>
                  ))}
              </div>
            </section>
          </div>
        }
      >
        <PracticeWorkspace
          initialCompanySlug={data.company.slug}
          initialCompanyName={data.company.name}
          initialCompanyCount={data.questions.length}
        />
      </Suspense>
    </div>
  );
}
