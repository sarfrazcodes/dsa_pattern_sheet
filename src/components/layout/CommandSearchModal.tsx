"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { useDsa } from "@/context/DsaContext";
import { filterAndRankQuestions } from "@/lib/curriculum/enrichQuestions";

export function CommandSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { snapshot } = useDsa();
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const topics = snapshot.topics
      .filter((t) => !q || t.name.toLowerCase().includes(q))
      .slice(0, 5)
      .map((t) => ({
        id: t.id,
        kind: "Topic",
        title: t.name,
        subtitle: t.category === "data_structure" ? "Data Structure" : "Algorithm",
        href: `/topics/${t.slug}`,
      }));

    const patterns = snapshot.topicPatterns
      .map((tp) => {
        const topic = snapshot.topics.find((t) => t.id === tp.topicId);
        const pattern = snapshot.patterns.find((p) => p.id === tp.patternId);
        if (!topic || !pattern) return null;
        return {
          id: tp.id,
          kind: "Pattern",
          title: `${pattern.name} (${topic.name})`,
          subtitle: tp.timeComplexity,
          href: `/patterns/${topic.slug}/${tp.slug}`,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .filter((p) => !q || p.title.toLowerCase().includes(q))
      .slice(0, 5);

    const companies = (snapshot.companies ?? [])
      .filter(
        (c) =>
          q &&
          (c.name.toLowerCase().includes(q) ||
            (c.aliases ?? []).some((al) => al.toLowerCase().includes(q)))
      )
      .slice(0, 4)
      .map((c) => ({
        id: `company-${c.id}`,
        kind: "Company",
        title: c.name,
        subtitle: "Filter Question Bank by company",
        href: `/questions?companies=${encodeURIComponent(c.id)}`,
      }));

    const rankedQuestions = filterAndRankQuestions({
      questions: snapshot.questions,
      topics: snapshot.topics,
      patterns: snapshot.patterns,
      topicPatterns: snapshot.topicPatterns,
      assignments: snapshot.assignments,
      companies: snapshot.companies,
      filters: {
        query,
        sort: query.trim() ? "rank" : "number_asc",
        page: 1,
        pageSize: 6,
      },
    }).items;

    const questions = rankedQuestions.map((item) => ({
      id: item.id,
      kind: "Question",
      title: `${item.questionNumber ? `[#${item.questionNumber}] ` : ""}${item.platformProblemId} · ${item.title}`,
      subtitle: `${item.platform} · ${item.difficulty}${item.companies.length > 0 ? ` · ${item.companies.slice(0, 2).map((c) => c.companyName).join(", ")}` : ""}`,
      href: `/questions?q=${encodeURIComponent(item.platformProblemId)}`,
    }));

    return [...companies, ...questions, ...patterns, ...topics];
  }, [query, snapshot]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-3 pt-4 backdrop-blur-[2px] sm:px-4 sm:pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      onClick={onClose}
    >
      <div
        className="animate-editorial-in w-full max-w-lg overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface-elevated)] shadow-[var(--shadow-lift)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex min-h-[48px] items-center gap-2.5 border-b border-[var(--border)] px-3.5 py-2.5 sm:px-4 sm:py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, patterns, or problem IDs..."
            className="min-h-[36px] flex-1 bg-transparent text-sm text-[var(--text)] placeholder-[var(--text-secondary)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-80 divide-y divide-[var(--border)] overflow-y-auto">
          {results.length === 0 ? (
            <li className="px-4 py-6 text-center text-xs text-[var(--text-secondary)]">
              No matching topics, patterns, or questions.
            </li>
          ) : (
            results.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push(r.href);
                  }}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors hover:bg-[var(--surface-2)]"
                >
                  <div>
                    <div className="text-sm font-medium text-[var(--text)]">{r.title}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{r.subtitle}</div>
                  </div>
                  <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent)]">
                    {r.kind}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
