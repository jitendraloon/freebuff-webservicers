"use client";

import React, { useState } from "react";
import { CheckCircle2, Copy, Shield, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  beginTwoFactor,
  verifyTwoFactor,
  disableTwoFactor,
} from "@/app/(portal)/dashboard/_actions";

export function SecuritySettings({ twoFactorEnabled }: { twoFactorEnabled: boolean }) {
  const [enabled, setEnabled] = useState(twoFactorEnabled);
  const [secret, setSecret] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleBegin = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await beginTwoFactor();
      if (res.ok) {
        setSecret(res.data.secret);
        setQr(res.data.qrCode);
      } else {
        setMsg({ ok: false, text: res.error });
      }
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Failed to start 2FA." });
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await verifyTwoFactor(code);
      if (res.ok) {
        setEnabled(true);
        setSecret(null);
        setQr(null);
        setCode("");
        setMsg({ ok: true, text: "Two-factor authentication enabled." });
      } else {
        setMsg({ ok: false, text: res.error });
      }
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Verification failed." });
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await disableTwoFactor(code);
      if (res.ok) {
        setEnabled(false);
        setCode("");
        setMsg({ ok: true, text: "Two-factor authentication disabled." });
      } else {
        setMsg({ ok: false, text: res.error });
      }
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Failed to disable 2FA." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[var(--primary-text)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Two-Factor Authentication (TOTP)</h3>
        </div>
        <Badge tone={enabled ? "success" : "warning"} variant="sm">
          {enabled ? "Enabled" : "Disabled"}
        </Badge>
      </div>
      <p className="text-xs text-[var(--muted-foreground)]">
        Protect your account with Google Authenticator, Authy, or 1Password.
      </p>

      {msg ? (
        <div
          className={`flex items-center gap-2 rounded-[var(--radius-control)] px-3 py-2 text-xs ${
            msg.ok
              ? "bg-[var(--insight-surface)] text-[var(--insight-foreground)]"
              : "bg-[var(--danger-subtle)] text-[var(--destructive)]"
          }`}
        >
          {msg.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : null}
          {msg.text}
        </div>
      ) : null}

      {!enabled && secret ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40 p-3.5">
          <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white p-1.5 shadow-sm">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt="TOTP QR code" className="h-full w-full object-contain" />
            ) : null}
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="text-[11px] font-medium text-[var(--foreground)]">Manual Setup Key</div>
            <div className="flex items-center gap-2">
              <code className="rounded bg-[var(--card)] border border-[var(--border)] px-2 py-1 font-mono text-xs text-[var(--foreground)]">
                {secret}
              </code>
              <Button variant="ghost" size="xs" onClick={() => navigator.clipboard?.writeText(secret)}>
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            label="6-Digit Verification Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="123456"
            maxLength={6}
          />
        </div>
        {!enabled && !secret ? (
          <Button variant="primary" size="sm" disabled={loading} onClick={handleBegin}>
            <ShieldCheck className="h-3.5 w-3.5" />
            {loading ? "Loading..." : "Set Up 2FA"}
          </Button>
        ) : (
          <Button
            variant={enabled ? "outline" : "primary"}
            size="sm"
            disabled={loading || !/^\d{6}$/.test(code)}
            onClick={enabled ? handleDisable : handleVerify}
          >
            {loading ? "Processing..." : enabled ? "Disable 2FA" : "Verify & Enable"}
          </Button>
        )}
      </div>
    </Card>
  );
}