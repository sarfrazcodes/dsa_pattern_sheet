"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, Inbox, RefreshCw } from "lucide-react";
import { DsaThreeDLoader } from "./DsaThreeDLoader";

export interface DsaLoadingStateProps {
  label?: string;
  variant?: "cards" | "rows" | "detail";
  count?: number;
  delayMs?: number;
}

export function DsaLoadingState({
  label = "Preparing your learning space...",
  variant = "cards",
  count = 4,
  delayMs = 150,
}: DsaLoadingStateProps) {
  const [visible, setVisible] = useState(delayMs === 0);

  useEffect(() => {
    if (delayMs === 0) return;
    const timer = window.setTimeout(() => setVisible(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);

  if (!visible) {
    return <div aria-hidden="true" className="min-h-[160px]" />;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="space-y-6 py-4 transition-opacity duration-200"
    >
      <div className="surface-panel rounded-[12px] px-6 py-6">
        <DsaThreeDLoader message={label} size="md" showQuote />
      </div>

      {variant === "cards" && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: count }).map((_, idx) => (
            <div
              key={idx}
              className="surface-panel space-y-3 rounded-[10px] p-5"
              aria-hidden="true"
            >
              <div className="h-3 w-20 animate-pulse rounded bg-[var(--surface-2)] motion-reduce:animate-none" />
              <div className="h-5 w-3/4 animate-pulse rounded bg-[var(--surface-2)] motion-reduce:animate-none" />
              <div className="h-3 w-full animate-pulse rounded bg-[var(--surface-2)] motion-reduce:animate-none" />
              <div className="h-2 w-1/2 animate-pulse rounded bg-[var(--surface-2)] motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      )}

      {variant === "rows" && (
        <div className="surface-panel space-y-3 rounded-[10px] p-4" aria-hidden="true">
          {Array.from({ length: count }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-3 last:border-b-0 last:pb-0"
            >
              <div className="h-4 w-1/3 animate-pulse rounded bg-[var(--surface-2)] motion-reduce:animate-none" />
              <div className="h-4 w-20 animate-pulse rounded bg-[var(--surface-2)] motion-reduce:animate-none" />
              <div className="h-4 w-24 animate-pulse rounded bg-[var(--surface-2)] motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      )}

      {variant === "detail" && (
        <div className="surface-panel space-y-4 rounded-[10px] p-6" aria-hidden="true">
          <div className="h-6 w-2/5 animate-pulse rounded bg-[var(--surface-2)] motion-reduce:animate-none" />
          <div className="h-4 w-full animate-pulse rounded bg-[var(--surface-2)] motion-reduce:animate-none" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--surface-2)] motion-reduce:animate-none" />
        </div>
      )}
    </div>
  );
}

export function DsaErrorState({
  title = "Unable to load curriculum data",
  message,
  onRetry,
}: {
  title?: string;
  message?: string | null;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="surface-panel flex flex-col items-start gap-3 rounded-[10px] border border-[var(--danger)]/40 p-6"
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-[var(--danger)]">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>{title}</span>
      </div>
      {message && <p className="text-xs text-[var(--text-secondary)]">{message}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry loading
        </button>
      )}
    </div>
  );
}

export function DsaEmptyState({
  title = "No items found",
  description,
  action,
}: {
  title?: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="surface-panel flex flex-col items-start gap-2 rounded-[10px] border-dashed p-8">
      <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
        <Inbox className="h-4 w-4 text-[var(--text-secondary)]" />
        <span>{title}</span>
      </div>
      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
