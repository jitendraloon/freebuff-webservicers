"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { saveCustomFields } from "@/app/(admin)/admin/_actions";
import type { CustomField } from "@/server/admin/data";

const FIELD_TYPES = ["TEXT", "TEXTAREA", "SELECT", "FILE", "URL", "EMAIL", "PHONE"] as const;

export function CustomFieldsManager({ fields }: { fields: CustomField[] }) {
  const router = useRouter();
  const [items, setItems] = useState<CustomField[]>(fields);
  const [label, setLabel] = useState("");
  const [fieldType, setFieldType] = useState<(typeof FIELD_TYPES)[number]>("TEXT");
  const [required, setRequired] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addItem = () => {
    if (!label.trim()) return setError("Label is required.");
    setItems((prev) => [
      ...prev,
      { id: `cf_${Date.now()}`, label: label.trim(), fieldType, required, department: null },
    ]);
    setLabel("");
    setRequired(false);
    setError(null);
  };

  const removeItem = (id: string) => setItems((prev) => prev.filter((f) => f.id !== id));

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await saveCustomFields(items);
      if (res.ok) router.refresh();
      else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSaving(false);
    }
  };

  const columns: Column<CustomField>[] = [
    { key: "label", header: "Label", render: (row) => <span className="text-xs font-medium text-[var(--foreground)]">{row.label}{row.required ? <span className="text-[var(--destructive)]"> *</span> : null}</span> },
    { key: "fieldType", header: "Type", render: (row) => <span className="text-xs text-[var(--muted-foreground)] capitalize">{row.fieldType.toLowerCase()}</span> },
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
          <Input label="Label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Project ID" />
          <Select label="Field Type" value={fieldType} onChange={(e) => setFieldType(e.target.value as (typeof FIELD_TYPES)[number])}>
            {FIELD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
          <label className="flex items-center gap-2 pb-2.5 cursor-pointer">
            <input type="checkbox" checked={required} onChange={(e) => setRequired(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
            <span className="text-xs text-[var(--foreground)]">Required</span>
          </label>
          <Button type="button" variant="outline" size="sm" onClick={addItem}>
            <Plus className="h-3.5 w-3.5" />Add Field
          </Button>
        </div>
      </Card>
      <Card className="p-5 space-y-4">
        <DataTable columns={columns} data={items} rowKey={(row) => row.id} emptyMessage="No custom fields. Add one above." />
        <div className="flex justify-end">
          <Button variant="primary" size="sm" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? "Saving..." : "Save Custom Fields"}
          </Button>
        </div>
      </Card>
    </div>
  );
}