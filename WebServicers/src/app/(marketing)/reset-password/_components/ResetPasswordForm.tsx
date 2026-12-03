"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { apiFetch } from "@/lib/http";

function ResetPasswordInner() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token) return setError("Missing reset token. Please request a new link.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setLoading(true);
    try {
      await apiFetch("/api/auth/csrf").catch(() => undefined);
      await apiFetch("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      router.push("/login?reset=success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto surface-card rounded-2xl p-6 sm:p-10">
      <div className="mb-6">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--ws-brand-lilac-soft)] text-[var(--ws-brand-lilac-deep)]">
          <Lock className="h-5 w-5" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold text-[var(--ws-text-primary)]">Set a new password</h1>
        <p className="text-sm text-[var(--ws-text-secondary)] mt-1">Choose a strong password to regain access to your account.</p>
      </div>

      {error ? <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="rp-password" className="block text-sm font-medium text-[var(--ws-text-primary)] mb-1.5">New password</label>
          <div className="relative">
            <Lock className="h-4 w-4 text-[var(--ws-text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="rp-password"
              type={show ? "text" : "password"}
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-xl border border-[var(--ws-border-color)] bg-white pl-10 pr-10 py-2.5 text-sm text-[var(--ws-text-primary)] placeholder:text-[var(--ws-text-secondary)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--ws-brand-lilac-deep)]/30 focus:border-[var(--ws-brand-lilac-deep)]"
            />
            <button type="button" onClick={() => setShow((p) => !p)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] cursor-pointer">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="rp-confirm" className="block text-sm font-medium text-[var(--ws-text-primary)] mb-1.5">Confirm password</label>
          <div className="relative">
            <Lock className="h-4 w-4 text-[var(--ws-text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="rp-confirm"
              type={show ? "text" : "password"}
              required
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter your password"
              className="w-full rounded-xl border border-[var(--ws-border-color)] bg-white pl-10 pr-4 py-2.5 text-sm text-[var(--ws-text-primary)] placeholder:text-[var(--ws-text-secondary)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--ws-brand-lilac-deep)]/30 focus:border-[var(--ws-brand-lilac-deep)]"
            />
          </div>
        </div>
        <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[var(--ws-foreground)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--ws-brand-lilac-deep)] transition-colors disabled:opacity-60 cursor-pointer">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {loading ? "Updating..." : "Update password"}
          {!loading ? <ArrowRight className="h-4 w-4" /> : null}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--ws-text-secondary)]">
        <Link href="/login" className="font-semibold text-[var(--ws-brand-lilac-deep)] hover:underline">Back to sign in</Link>
      </p>
    </div>
  );
}

export function ResetPasswordForm() {
  return (
    <Suspense fallback={<div className="max-w-md mx-auto surface-card rounded-2xl p-10 text-center text-sm text-[var(--ws-text-secondary)]">Loading...</div>}>
      <ResetPasswordInner />
    </Suspense>
  );
}