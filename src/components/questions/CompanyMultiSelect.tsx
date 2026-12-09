"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Building2, Check, ChevronDown, Search, X } from "lucide-react";
import type { Company } from "@/domain/types";

interface CompanyMultiSelectProps {
  companies: Company[];
  selectedIds: string[];
  onChange: (nextIds: string[]) => void;
  /** Render inline inside mobile bottom sheet rather than floating dropdown popover */
  inline?: boolean;
}

export function CompanyMultiSelect({
  companies,
  selectedIds,
  onChange,
  inline = false,
}: CompanyMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (inline || !open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [inline, open]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const filteredCompanies = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? companies.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            (c.aliases ?? []).some((a) => a.toLowerCase().includes(q))
        )
      : companies;

    // Show selected companies first when no active query
    if (!q && selectedIds.length > 0) {
      return [...list].sort((a, b) => {
        const as = selectedSet.has(a.id) ? 0 : 1;
        const bs = selectedSet.has(b.id) ? 0 : 1;
        return as - bs || a.name.localeCompare(b.name);
      });
    }
    return list;
  }, [companies, search, selectedIds.length, selectedSet]);

  const toggleCompany = (id: string) => {
    if (selectedSet.has(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const selectedLabels = useMemo(() => {
    if (selectedIds.length === 0) return "All Companies";
    const byId = new Map(companies.map((c) => [c.id, c.name]));
    const names = selectedIds.map((id) => byId.get(id)).filter(Boolean) as string[];
    if (names.length === 1) return names[0];
    return `${names[0]} +${names.length - 1}`;
  }, [companies, selectedIds]);

  const selectorBody = (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
        <input
          type="search"
          aria-label="Filter company list"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Find company (e.g. Google, Meta, Amazon)..."
          className="min-h-[38px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] pl-8 pr-7 text-xs text-[var(--text)] placeholder-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
        />
        {search ? (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear company search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-secondary)] hover:text-[var(--text)]"
          >
            <X className="h-3 w-3" />
          </button>
        ) : null}
      </div>

      {selectedIds.length > 0 ? (
        <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
          <span>{selectedIds.length} selected</span>
          <button
            type="button"
            onClick={() => onChange([])}
            className="font-medium text-[var(--accent)] hover:underline"
          >
            Clear companies
          </button>
        </div>
      ) : null}

      <div className="max-h-52 overflow-y-auto rounded-[6px] border border-[var(--border)] bg-[var(--surface)] divide-y divide-[var(--border)]">
        {filteredCompanies.length === 0 ? (
          <div className="px-3 py-4 text-center text-xs text-[var(--text-secondary)]">
            No matching companies in directory.
          </div>
        ) : (
          filteredCompanies.map((c) => {
            const checked = selectedSet.has(c.id);
            return (
              <button
                key={c.id}
                type="button"
                role="option"
                aria-selected={checked}
                onClick={() => toggleCompany(c.id)}
                className={`flex min-h-[38px] w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors ${
                  checked
                    ? "bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                    : "text-[var(--text)] hover:bg-[var(--surface-2)]"
                }`}
              >
                <span className="min-w-0 truncate">
                  {c.name}
                  {c.aliases && c.aliases.length > 0 ? (
                    <span className="ml-1 text-[10px] text-[var(--text-secondary)]">
                      ({c.aliases[0]})
                    </span>
                  ) : null}
                </span>
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    checked
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--border)] bg-[var(--surface-2)]"
                  }`}
                >
                  {checked ? <Check className="h-3 w-3" /> : null}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  if (inline) {
    return selectorBody;
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Filter by companies"
        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-[6px] border px-2.5 py-1.5 text-xs font-medium transition-colors ${
          selectedIds.length > 0
            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
            : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--accent)]"
        }`}
      >
        <Building2 className="h-3.5 w-3.5 shrink-0" />
        <span className="max-w-[140px] truncate">{selectedLabels}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" />
      </button>

      {open ? (
        <div className="surface-panel absolute left-0 top-[calc(100%+6px)] z-40 w-72 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-xl">
          {selectorBody}
        </div>
      ) : null}
    </div>
  );
}
