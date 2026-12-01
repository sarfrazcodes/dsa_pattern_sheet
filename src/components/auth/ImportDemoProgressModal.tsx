"use client";

import React, { useState } from "react";
import { UploadCloud, X } from "lucide-react";
import type { DemoImportCandidate } from "@/lib/repositories/supabaseRepository";

export function ImportDemoProgressModal({
  open,
  candidates,
  onConfirm,
  onDismiss,
}: {
  open: boolean;
  candidates: DemoImportCandidate[];
  onConfirm: () => Promise<void>;
  onDismiss: () => void;
}) {
  const [importing, setImporting] = useState(false);

  if (!open || candidates.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
      <div className="animate-editorial-in w-full max-w-md rounded-[12px] border border-[var(--border)] bg-[var(--surface-elevated)] p-6 shadow-[var(--shadow-lift)]">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2 text-base font-semibold text-[var(--text)]">
            <UploadCloud className="h-4 w-4 text-[var(--accent)]" />
            <span>Import Local Demo Progress?</span>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss import prompt"
            className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          We detected <strong className="text-[var(--text)]">{candidates.length}</strong> question
          progress {candidates.length === 1 ? "record" : "records"} saved in your browser&apos;s
          local demo that are not yet in your cloud account:
        </p>

        <ul className="mt-3 max-h-40 divide-y divide-[var(--border)] overflow-y-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs">
          {candidates.map((c) => (
            <li key={c.cloudQuestionId} className="flex items-center justify-between py-2">
              <span className="truncate pr-2 font-medium text-[var(--text)]">{c.title}</span>
              <span className="shrink-0 font-mono text-[var(--accent)]">{c.progress.status}</span>
            </li>
          ))}
        </ul>

        <p className="mt-3 text-xs text-[var(--text-secondary)]">
          Existing cloud progress will not be overwritten.
        </p>

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onDismiss}
            disabled={importing}
            className="btn-3d btn-3d-secondary px-4 py-2 text-xs"
          >
            Skip
          </button>
          <button
            type="button"
            disabled={importing}
            onClick={async () => {
              setImporting(true);
              await onConfirm();
              setImporting(false);
            }}
            className="btn-3d btn-3d-primary px-4 py-2 text-xs"
          >
            {importing ? "Importing..." : `Import ${candidates.length} Records`}
          </button>
        </div>
      </div>
    </div>
  );
}
