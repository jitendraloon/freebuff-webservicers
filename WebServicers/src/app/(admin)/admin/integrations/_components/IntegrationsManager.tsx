"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, KeyRound, Loader2, Mail, Save, ShieldCheck, HardDrive } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { saveIntegration } from "@/app/(admin)/admin/_actions";
import type { AdminIntegrationRow } from "@/server/admin/data";

interface FieldDef {
  key: string;
  label: string;
  secret?: boolean;
}

const PROVIDER_FIELDS: Record<string, FieldDef[]> = {
  google: [
    { key: "clientId", label: "Client ID" },
    { key: "clientSecret", label: "Client Secret", secret: true },
  ],
  github: [
    { key: "clientId", label: "Client ID" },
    { key: "clientSecret", label: "Client Secret", secret: true },
  ],
  smtp: [
    { key: "host", label: "SMTP Host" },
    { key: "port", label: "Port" },
    { key: "username", label: "Username" },
    { key: "password", label: "Password", secret: true },
    { key: "fromEmail", label: "From Email" },
  ],
  ftp: [
    { key: "host", label: "Host" },
    { key: "port", label: "Port" },
    { key: "username", label: "Username" },
    { key: "password", label: "Password", secret: true },
  ],
  r2: [
    { key: "accountId", label: "Account ID" },
    { key: "accessKeyId", label: "Access Key ID" },
    { key: "secretAccessKey", label: "Secret Access Key", secret: true },
    { key: "bucket", label: "Bucket" },
  ],
  turnstile: [
    { key: "siteKey", label: "Site Key" },
    { key: "secretKey", label: "Secret Key", secret: true },
  ],
  recaptcha: [
    { key: "siteKey", label: "Site Key" },
    { key: "secretKey", label: "Secret Key", secret: true },
  ],
  stripe: [
    { key: "publishableKey", label: "Publishable Key" },
    { key: "secretKey", label: "Secret Key", secret: true },
    { key: "webhookSecret", label: "Webhook Secret", secret: true },
  ],
  paypal: [
    { key: "clientId", label: "Client ID" },
    { key: "secret", label: "Secret", secret: true },
    { key: "mode", label: "Mode (sandbox/live)" },
  ],
};

const CATEGORY_META: Record<string, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  payment: { label: "Payment Gateways", icon: CreditCard },
  oauth: { label: "OAuth / SSO", icon: KeyRound },
  email: { label: "Email Delivery", icon: Mail },
  storage: { label: "Storage", icon: HardDrive },
  captcha: { label: "Captcha", icon: ShieldCheck },
};

const CATEGORY_ORDER = ["payment", "oauth", "email", "storage", "captcha"];

function ProviderCard({ row }: { row: AdminIntegrationRow }) {
  const router = useRouter();
  const fields = PROVIDER_FIELDS[row.provider] ?? [
    { key: "apiKey", label: "API Key", secret: true },
  ];
  const [enabled, setEnabled] = useState(row.enabled);
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const config: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(values)) {
        if (v.trim()) config[k] = v.trim();
      }
      const res = await saveIntegration({ category: row.category as "payment" | "oauth" | "email" | "storage" | "captcha", provider: row.provider, enabled, config });
      if (res.ok) {
        setSaved(true);
        setValues({});
        router.refresh();
      } else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-semibold text-[var(--foreground)] capitalize">{row.provider}</span>
          {row.hasConfig ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--success)]">
              <CheckCircle2 className="h-3 w-3" />Configured
            </span>
          ) : (
            <span className="rounded-full bg-[var(--muted)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted-foreground)]">Not set</span>
          )}
        </div>
        <label className="flex items-center gap-2 cursor-pointer shrink-0">
          <span className="text-[11px] text-[var(--muted-foreground)]">Enabled</span>
          <button
            type="button"
            onClick={() => setEnabled((p) => !p)}
            className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors cursor-pointer ${enabled ? "bg-[var(--success)]" : "bg-[var(--muted)]"}`}
            aria-label="Toggle integration"
          >
            <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${enabled ? "translate-x-3.5" : "translate-x-0.5"}`} />
          </button>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {fields.map((f) => {
          const masked = typeof row.config?.[f.key] === "string" ? (row.config as Record<string, string>)[f.key] : null;
          return (
            <Input
              key={f.key}
              label={f.label}
              type={f.secret ? "password" : "text"}
              value={values[f.key] ?? ""}
              placeholder={masked ?? ""}
              onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
            />
          );
        })}
      </div>

      {error ? <div className="text-[11px] text-[var(--destructive)]">{error}</div> : null}
      {saved ? <div className="text-[11px] text-[var(--success)]">Saved.</div> : null}

      <div className="flex justify-end">
        <Button variant="primary" size="sm" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>
    </Card>
  );
}

export function IntegrationsManager({ integrations }: { integrations: AdminIntegrationRow[] }) {
  const grouped = React.useMemo(() => {
    const map = new Map<string, AdminIntegrationRow[]>();
    for (const row of integrations) {
      const list = map.get(row.category) ?? [];
      list.push(row);
      map.set(row.category, list);
    }
    return map;
  }, [integrations]);

  const categories = CATEGORY_ORDER.filter((c) => grouped.has(c));

  if (integrations.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-[var(--muted-foreground)]">
        No integration slots configured. Run the database seed to create provider slots.
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      {categories.map((cat) => {
        const meta = CATEGORY_META[cat] ?? { label: cat, icon: KeyRound };
        const Icon = meta.icon;
        return (
          <div key={cat} className="space-y-3">
            <div className="flex items-center gap-2">
              <Icon className="h-4 w-4 text-[var(--primary-text)]" />
              <h3 className="text-sm font-semibold text-[var(--foreground)]">{meta.label}</h3>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {(grouped.get(cat) ?? []).map((row) => <ProviderCard key={row.id} row={row} />)}
            </div>
          </div>
        );
      })}
    </div>
  );
}