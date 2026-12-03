"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { saveCustomStatuses } from "@/app/(admin)/admin/_actions";
import type { CustomStatus } from "@/server/admin/data";

export function CustomStatusesManager({ statuses }: { statuses: CustomStatus[] }) {
  const router = useRouter();
  const [items, setItems] = useState<CustomStatus[]>(statuses);
  const [label, setLabel] = useState("");
  const [color, setColor] = useState("#3b82f6");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addItem = () => {
    if (!label.trim()) return setError("Label is required.");
    setItems((prev) => [...prev, { id: `cs_${Date.now()}`, label: label.trim(), color }]);
    setLabel("");
    setError(null);
  };

  const removeItem = (id: string) => setItems((prev) => prev.filter((s) => s.id !== id));

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await saveCustomStatuses(items);
      if (res.ok) router.refresh();
      else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSaving(false);
    }
  };

  const columns: Column<CustomStatus>[] = [
    {
      key: "label",
      header: "Label",
      render: (row) => (
        <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--foreground)]">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: row.color }} />
          {row.label}
        </span>
      ),
    },
    { key: "color", header: "Color", render: (row) => <span className="font-mono text-xs text-[var(--muted-foreground)]">{row.color}</span> },
    {
      key: "actions",
      header: "",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (row) => (
        <Button variant="ghost" size="xs" onClick={() => removeItem(row.id)}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5 max-w-3xl">
      {error ? <div className="rounded-[var(--radius-control)] bg-[var(--danger-subtle)] px-3 py-2 text-xs text-[var(--destructive)]">{error}</div> : null}
      <Card className="p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
          <Input label="Label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Escalated" />
          <Input label="Color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="!h-9 !p-1" />
          <Button type="button" variant="outline" size="sm" onClick={addItem}>
            <Plus className="h-3.5 w-3.5" />Add Status
          </Button>
        </div>
      </Card>
      <Card className="p-5 space-y-4">
        <DataTable columns={columns} data={items} rowKey={(row) => row.id} emptyMessage="No custom statuses. Add one above." />
        <div className="flex justify-end">
          <Button variant="primary" size="sm" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? "Saving..." : "Save Custom Statuses"}
          </Button>
        </div>
      </Card>
    </div>
  );
}