import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { toAbsoluteUrl } from "@/lib/seo/config";
import {
  loadPublicCompanyDirectory,
  loadPublicCompanyPracticeDetail,
} from "@/lib/supabase/publicPractice";
import { JsonLd } from "@/components/seo/JsonLd";
import { DsaLoadingState } from "@/components/ui/DsaLoadingState";
import { PracticeWorkspace } from "@/components/practice/PracticeWorkspace";

export const revalidate = 3600;

interface CompanyPracticePageProps {
  params: Promise<{ companySlug: string }>;
}

export async function generateStaticParams() {
  const dir = await loadPublicCompanyDirectory();
  return dir
    .filter((entry) => entry.questionCount >= 5)
    .slice(0, 40)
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
    openGraph: {
      title: ogTitle,
      description,
      url: toAbsoluteUrl(`/practice/${data.company.slug}`),
    },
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

      <Suspense fallback={<DsaLoadingState label={`Loading ${data.company.name} practice...`} variant="rows" count={6} />}>
        <PracticeWorkspace
          initialCompanySlug={data.company.slug}
          initialCompanyName={data.company.name}
          initialCompanyCount={data.questions.length}
        />
      </Suspense>
    </div>
  );
}
