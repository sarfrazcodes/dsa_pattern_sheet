"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { useDsa } from "@/context/DsaContext";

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

    const questions = snapshot.questions
      .filter(
        (item) =>
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.platformProblemId.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((item) => ({
        id: item.id,
        kind: "Question",
        title: `#${item.platformProblemId} ${item.title}`,
        subtitle: `${item.platform} · ${item.difficulty}`,
        href: "/questions",
      }));

    return [...patterns, ...topics, ...questions];
  }, [query, snapshot]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#141B27]/50 px-4 pt-20"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-[10px] border border-[#DEDCD4] bg-white shadow-[0_8px_24px_rgba(20,27,39,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[#DEDCD4] px-4 py-3">
          <Search className="h-4 w-4 text-[#5E6875]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, patterns, or problem IDs..."
            className="flex-1 bg-transparent text-sm text-[#141B27] placeholder-[#5E6875] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded p-1 text-[#5E6875] hover:bg-[#F2EFE7] hover:text-[#141B27]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-80 divide-y divide-[#DEDCD4] overflow-y-auto">
          {results.length === 0 ? (
            <li className="px-4 py-6 text-center text-xs text-[#5E6875]">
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
                  className="flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors hover:bg-[#F2EFE7]"
                >
                  <div>
                    <div className="text-sm font-medium text-[#141B27]">{r.title}</div>
                    <div className="text-xs text-[#5E6875]">{r.subtitle}</div>
                  </div>
                  <span className="rounded bg-[#F2EFE7] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#54718B]">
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
