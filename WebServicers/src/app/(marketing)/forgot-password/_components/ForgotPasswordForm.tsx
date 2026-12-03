"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Loader2, Mail } from "lucide-react";
import { apiFetch } from "@/lib/http";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [resetUrl, setResetUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setResetUrl(null);
    if (!email.trim()) return setError("Enter your email address.");
    setLoading(true);
    try {
      // Ensure a CSRF cookie exists for this anonymous session.
      await apiFetch("/api/auth/csrf").catch(() => undefined);
      const res = await apiFetch<{ ok: boolean; message?: string; resetUrl?: string }>(
        "/api/auth/forgot-password",
        { method: "POST", body: JSON.stringify({ email: email.trim() }) },
      );
      setMessage(res.message ?? "If an account exists for that email, a reset link has been sent.");
      if (res.resetUrl) setResetUrl(res.resetUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto surface-card rounded-2xl p-6 sm:p-10">
      <div className="mb-6">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--ws-brand-lilac-soft)] text-[var(--ws-brand-lilac-deep)]">
          <Mail className="h-5 w-5" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold text-[var(--ws-text-primary)]">Forgot password</h1>
        <p className="text-sm text-[var(--ws-text-secondary)] mt-1">Enter your account email and we&apos;ll send you a reset link.</p>
      </div>

      {error ? <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
      {message ? <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}

      {resetUrl ? (
        <div className="mb-4 rounded-xl border border-[var(--ws-border-color)] bg-[var(--ws-background-warm)] px-4 py-3 text-xs text-[var(--ws-text-secondary)]">
          <p className="font-medium text-[var(--ws-text-primary)] mb-1">Demo reset link (no email transport configured):</p>
          <Link href={resetUrl} className="font-semibold text-[var(--ws-brand-lilac-deep)] hover:underline break-all">{resetUrl}</Link>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="fp-email" className="block text-sm font-medium text-[var(--ws-text-primary)] mb-1.5">Email address</label>
          <div className="relative">
            <Mail className="h-4 w-4 text-[var(--ws-text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="fp-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-xl border border-[var(--ws-border-color)] bg-white pl-10 pr-4 py-2.5 text-sm text-[var(--ws-text-primary)] placeholder:text-[var(--ws-text-secondary)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--ws-brand-lilac-deep)]/30 focus:border-[var(--ws-brand-lilac-deep)]"
            />
          </div>
        </div>
        <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[var(--ws-foreground)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--ws-brand-lilac-deep)] transition-colors disabled:opacity-60 cursor-pointer">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {loading ? "Sending..." : "Send reset link"}
          {!loading ? <ArrowRight className="h-4 w-4" /> : null}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--ws-text-secondary)]">
        <Link href="/login" className="inline-flex items-center gap-1 font-semibold text-[var(--ws-brand-lilac-deep)] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
        </Link>
      </p>
    </div>
  );
}