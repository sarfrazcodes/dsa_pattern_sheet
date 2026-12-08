"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock, LogIn, UserPlus, X } from "lucide-react";

interface SignInRequiredModalProps {
  open: boolean;
  actionLabel: string;
  onClose: () => void;
}

export function SignInRequiredModal({
  open,
  actionLabel,
  onClose,
}: SignInRequiredModalProps) {
  const pathname = usePathname();
  if (!open) return null;

  const redirectParam = pathname ? `?redirect=${encodeURIComponent(pathname)}` : "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-required-title"
      onClick={onClose}
    >
      <div
        className="surface-panel relative w-full max-w-md rounded-t-[16px] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:rounded-[12px] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in notice"
          className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--accent-soft)] text-[var(--accent)]">
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
              Guest Mode · Read-Only
            </p>
            <h2 id="signin-required-title" className="text-xl font-semibold text-[var(--text)]">
              Sign in required
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          Sign in or create a free <strong className="text-[var(--text)]">GrabDSA</strong> account
          to <span className="font-medium text-[var(--text)]">{actionLabel}</span>, save personal
          notes, and sync your curriculum progress across devices.
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Link
            href={`/login${redirectParam}`}
            onClick={onClose}
            className="btn-3d btn-3d-primary flex-1 px-4 py-2.5 text-center text-sm"
          >
            <LogIn className="h-4 w-4" />
            <span>Sign In</span>
          </Link>
          <Link
            href={`/register${redirectParam}`}
            onClick={onClose}
            className="btn-3d btn-3d-secondary flex-1 px-4 py-2.5 text-center text-sm"
          >
            <UserPlus className="h-4 w-4" />
            <span>Create Account</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full rounded-[8px] py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
        >
          Continue browsing as Guest
        </button>
      </div>
    </div>
  );
}
