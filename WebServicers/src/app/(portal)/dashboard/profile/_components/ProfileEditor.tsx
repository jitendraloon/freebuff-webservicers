"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { updateProfile } from "@/app/(portal)/dashboard/_actions";

export function ProfileEditor({ name, email }: { name: string; email: string }) {
  const [value, setValue] = useState(name);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await updateProfile(value);
      if (res.ok) setMsg({ ok: true, text: "Profile updated." });
      else setMsg({ ok: false, text: res.error });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Failed to update." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="p-5 space-y-4">
      <h3 className="text-sm font-semibold text-[var(--foreground)]">Profile Information</h3>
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
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <Input label="Full Name" value={value} onChange={(e) => setValue(e.target.value)} required />
          <Input label="Email Address" type="email" value={email} disabled hint="Managed via SSO sign-in" />
        </div>
        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </Card>
  );
}