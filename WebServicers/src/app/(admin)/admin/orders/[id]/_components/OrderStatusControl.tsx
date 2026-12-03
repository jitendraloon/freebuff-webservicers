"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { adminUpdateOrderStatus } from "@/app/(admin)/admin/_actions";
import type { OrderStatus } from "@/lib/constants";

const STATUSES: OrderStatus[] = ["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED", "REFUNDED"];

export function OrderStatusControl({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const router = useRouter();
  const [value, setValue] = useState<OrderStatus>(status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await adminUpdateOrderStatus(orderId, value);
      if (res.ok) router.refresh();
      else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-end gap-2">
      <div className="w-40">
        <Select label="Order Status" value={value} onChange={(e) => setValue(e.target.value as OrderStatus)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
          ))}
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