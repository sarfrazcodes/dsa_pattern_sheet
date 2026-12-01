"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const { isConfigured, signUp } = useAuth();
  const router = useRouter();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!displayName.trim() || !email.trim()) {
      setError("Display name and email are required.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    const res = await signUp(email, password, displayName);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    if (res.needsEmailConfirmation) {
      setConfirmationSent(true);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="surface-panel rounded-[12px] p-8">
        <p className="font-mono text-xs text-[var(--accent)]">Registration</p>
        <h1 className="mt-1 text-3xl text-[var(--text)]">Create your DSA Nexus account</h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Your progress, notes, and recognition accuracy are stored privately under your account.
        </p>

        {!isConfigured ? (
          <div className="mt-4 rounded-[8px] border border-[var(--status-attempted-border)] bg-[var(--status-attempted-bg)] p-3.5 text-xs text-[var(--status-attempted-fg)]">
            Supabase is not configured in <code>.env.local</code>. Registration requires a connected
            Supabase project.
          </div>
        ) : null}

        {confirmationSent ? (
          <div className="mt-6 rounded-[8px] border border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] p-4 text-sm text-[var(--status-solved-fg)]">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              <span>Check your email</span>
            </div>
            <p className="mt-1.5 text-xs">
              We sent a confirmation link to <strong>{email}</strong>. Click it to activate your
              account and open your workspace.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error ? (
              <div className="flex items-start gap-2 rounded-[8px] border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] p-3 text-xs text-[var(--status-revision-fg)]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                Display Name
              </label>
              <input
                required
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g., Aarav Sharma"
                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text)]">Email</label>
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                Password (min 8 chars)
              </label>
              <input
                required
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text)]">
                Confirm Password
              </label>
              <input
                required
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="btn-3d btn-3d-primary w-full py-2.5 text-sm"
            >
              <UserPlus className="h-4 w-4" />
              <span>{submitting ? "Creating account..." : "Create Account"}</span>
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-[var(--border)] pt-4 text-center text-xs text-[var(--text-secondary)]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[var(--accent)] hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
