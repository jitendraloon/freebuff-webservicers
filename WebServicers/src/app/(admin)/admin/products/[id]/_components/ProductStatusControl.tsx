"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { updateProductStatus } from "@/app/(admin)/admin/_actions";

const STATUSES = ["ACTIVE", "DRAFT", "ARCHIVED"] as const;

export function ProductStatusControl({ productId, status }: { productId: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await updateProductStatus(productId, value);
      if (res.ok) router.refresh();
      else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-end gap-2">
      <div className="w-36">
        <Select label="Status" value={value} onChange={(e) => setValue(e.target.value)}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
      </div>
      <Button variant="primary" size="sm" onClick={handleSave} disabled={saving || value === status}>
        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
        {saving ? "Saving..." : "Update"}
      </Button>
      {error ? <span className="text-[11px] text-[var(--destructive)]">{error}</span> : null}
    </div>
  );
}