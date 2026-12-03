"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { formatDate, formatMoney } from "@/lib/formatters";
import { createCoupon, deleteCoupon, toggleCoupon } from "@/app/(admin)/admin/_actions";
import type { CouponRow } from "@/server/admin/data";

export function CouponsManager({ coupons }: { coupons: CouponRow[] }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [type, setType] = useState<"PERCENT" | "FIXED">("PERCENT");
  const [value, setValue] = useState("10");
  const [minOrder, setMinOrder] = useState("0");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!code.trim()) return setError("Code is required.");
    setSaving(true);
    try {
      const res = await createCoupon({
        code: code.trim(),
        type,
        value: Number.parseFloat(value || "0"),
        minOrderCents: Math.round(Number.parseFloat(minOrder || "0") * 100),
        enabled: true,
      });
      if (res.ok) {
        setCode("");
        setValue("10");
        setMinOrder("0");
        router.refresh();
      } else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string, enabled: boolean) => {
    await toggleCoupon(id, enabled);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    await deleteCoupon(id);
    router.refresh();
  };

  const columns: Column<CouponRow>[] = [
    { key: "code", header: "Code", render: (row) => <span className="font-mono text-xs font-semibold text-[var(--foreground)]">{row.code}</span> },
    {
      key: "value",
      header: "Discount",
      render: (row) => (
        <span className="text-xs text-[var(--foreground)]">
          {row.type === "PERCENT" ? `${row.value}%` : formatMoney(Math.round(row.value * 100), "USD")}
        </span>
      ),
    },
    { key: "minOrderCents", header: "Min Order", render: (row) => <span className="font-mono text-xs text-[var(--muted-foreground)]">{row.minOrderCents > 0 ? formatMoney(row.minOrderCents, "USD") : "—"}</span> },
    { key: "usedCount", header: "Used", render: (row) => <span className="font-mono text-xs">{row.usedCount}{row.maxUses ? ` / ${row.maxUses}` : ""}</span> },
    { key: "expiresAt", header: "Expires", render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{row.expiresAt ? formatDate(row.expiresAt) : "Never"}</span> },
    {
      key: "enabled",
      header: "Active",
      render: (row) => (
        <button
          type="button"
          onClick={() => handleToggle(row.id, !row.enabled)}
          className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors cursor-pointer ${row.enabled ? "bg-[var(--success)]" : "bg-[var(--muted)]"}`}
          aria-label="Toggle coupon"
        >
          <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${row.enabled ? "translate-x-3.5" : "translate-x-0.5"}`} />
        </button>
      ),
    },
    {
      key: "actions",
      header: "",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (row) => (
        <Button variant="ghost" size="xs" onClick={() => handleDelete(row.id)}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5 max-w-5xl">
      {error ? <div className="rounded-[var(--radius-control)] bg-[var(--danger-subtle)] px-3 py-2 text-xs text-[var(--destructive)]">{error}</div> : null}
      <Card className="p-5">
        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <Input label="Code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="SAVE10" />
          <Select label="Type" value={type} onChange={(e) => setType(e.target.value as "PERCENT" | "FIXED")}>
            <option value="PERCENT">Percentage %</option>
            <option value="FIXED">Fixed (USD)</option>
          </Select>
          <Input label="Value" type="number" min={0} step="0.01" value={value} onChange={(e) => setValue(e.target.value)} />
          <Input label="Min Order (USD)" type="number" min={0} step="0.01" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} />
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            Add
          </Button>
        </form>
      </Card>
      <Card className="p-5">
        <DataTable columns={columns} data={coupons} rowKey={(row) => row.id} emptyMessage="No coupons yet." />
      </Card>
    </div>
  );
}