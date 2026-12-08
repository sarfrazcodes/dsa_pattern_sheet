"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

function LoginForm() {
  const { isConfigured, signIn } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/dashboard";
  const callbackError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(
    callbackError ? "Authentication link expired or invalid. Please sign in again." : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }
    setSubmitting(true);
    const res = await signIn(email, password);
    setSubmitting(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    const safeRedirect =
      redirectPath.startsWith("/") &&
      !redirectPath.startsWith("//") &&
      !redirectPath.startsWith("/\\")
        ? redirectPath
        : "/dashboard";
    router.push(safeRedirect);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="surface-panel rounded-[12px] p-8">
        <p className="font-mono text-xs text-[var(--accent)]">Account</p>
        <h1 className="mt-1 text-3xl text-[var(--text)]">Sign in to GrabDSA</h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Access your personal progress, notes, revision schedule, and recognition history.
        </p>

        {!isConfigured ? (
          <div className="mt-4 rounded-[8px] border border-[var(--status-attempted-border)] bg-[var(--status-attempted-bg)] p-3.5 text-xs text-[var(--status-attempted-fg)]">
            Supabase environment variables are not configured yet. Running in{" "}
            <strong>Local Demo Mode</strong>—you can use the{" "}
            <Link href="/dashboard" className="underline">
              workspace directly
            </Link>{" "}
            without signing in, or configure <code>.env.local</code> per{" "}
            <code>docs/LOCAL_SETUP.md</code>.
          </div>
        ) : null}

        {error ? (
          <div className="mt-4 flex items-start gap-2 rounded-[8px] border border-[var(--status-revision-border)] bg-[var(--status-revision-bg)] p-3 text-xs text-[var(--status-revision-fg)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-medium text-[var(--text)]">Password</label>
              <Link href="/forgot-password" className="text-xs text-[var(--accent)] hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              required
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="btn-3d btn-3d-primary w-full py-2.5 text-sm"
          >
            <LogIn className="h-4 w-4" />
            <span>{submitting ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>

        <div className="mt-6 border-t border-[var(--border)] pt-4 text-center text-xs text-[var(--text-secondary)]">
          New to GrabDSA?{" "}
          <Link href="/register" className="font-semibold text-[var(--accent)] hover:underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-[var(--text-secondary)]">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
