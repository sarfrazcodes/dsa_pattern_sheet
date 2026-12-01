"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function ForgotPasswordPage() {
  const { isConfigured, requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setSubmitting(true);
    const res = await requestPasswordReset(email);
    setSubmitting(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="surface-panel rounded-[12px] p-8">
        <p className="font-mono text-xs text-[var(--accent)]">Recovery</p>
        <h1 className="mt-1 text-3xl text-[var(--text)]">Reset password</h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Enter your email to receive a secure password-reset link.
        </p>

        {sent ? (
          <div className="mt-6 rounded-[8px] border border-[var(--status-solved-border)] bg-[var(--status-solved-bg)] p-4 text-xs text-[var(--status-solved-fg)]">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              <span>Reset email sent</span>
            </div>
            <p className="mt-1">
              If an account exists for <strong>{email}</strong>, check your inbox for the reset link.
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
              <label className="mb-1 block text-xs font-medium text-[var(--text)]">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)]"
              />
            </div>
            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="btn-3d btn-3d-primary w-full py-2.5 text-sm"
            >
              <Mail className="h-4 w-4" />
              <span>{submitting ? "Sending..." : "Send Reset Link"}</span>
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-[var(--border)] pt-4 text-center text-xs">
          <Link href="/login" className="text-[var(--accent)] hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
