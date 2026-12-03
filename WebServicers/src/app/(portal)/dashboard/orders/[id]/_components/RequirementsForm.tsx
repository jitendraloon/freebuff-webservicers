"use client";

import React, { useState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { submitRequirements } from "@/app/(portal)/dashboard/_actions";
import type { OrderRequirementView } from "@/server/dashboard/data";

export function RequirementsForm({
  orderId,
  requirements,
}: {
  orderId: string;
  requirements: OrderRequirementView[];
}) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(requirements.map((r) => [r.key, r.value ?? ""])),
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await submitRequirements(orderId, values);
      if (res.ok) setMsg({ ok: true, text: "Requirements submitted for review." });
      else setMsg({ ok: false, text: res.error });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Failed to submit." });
    } finally {
      setSaving(false);
    }
  };

  if (requirements.length === 0) {
    return (
      <Card className="p-6 max-w-3xl">
        <p className="text-sm text-[var(--muted-foreground)]">
          No additional requirements are needed for this order.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6 max-w-3xl space-y-5">
      <div className="border-b border-[var(--border)] pb-3">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">Fulfillment Requirements</h3>
        <p className="text-xs text-[var(--muted-foreground)]">
          Provide the information required for our team to begin your service.
        </p>
      </div>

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

      <form onSubmit={handleSubmit} className="space-y-4">
        {requirements.map((field) => {
          const key = field.key;
          const val = values[key] ?? "";
          const setVal = (next: string) => setValues((prev) => ({ ...prev, [key]: next }));
          const isTextarea = field.fieldType === "TEXTAREA";
          return (
            <div key={field.key} className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--foreground)] flex items-center justify-between">
                <span>
                  {field.label} {field.required && <span className="text-[var(--destructive)]">*</span>}
                </span>
                <span className="text-[10px] text-[var(--muted-foreground)] capitalize">
                  {field.fieldType.toLowerCase()}
                </span>
              </label>
              {isTextarea ? (
                <Textarea
                  rows={3}
                  value={val}
                  onChange={(e) => setVal(e.target.value)}
                  required={field.required}
                  placeholder="Enter details..."
                />
              ) : (
                <Input
                  type={field.fieldType === "EMAIL" ? "email" : field.fieldType === "URL" ? "url" : field.fieldType === "PHONE" ? "tel" : "text"}
                  value={val}
                  onChange={(e) => setVal(e.target.value)}
                  required={field.required}
                  placeholder={`Enter ${field.label.toLowerCase()}...`}
                />
              )}
            </div>
          );
        })}

        <div className="pt-3 border-t border-[var(--border)] flex justify-end">
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save & Submit Requirements"}
          </Button>
        </div>
      </form>
    </Card>
  );
}