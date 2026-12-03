"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { createRequirement, deleteRequirement } from "@/app/(admin)/admin/_actions";
import type { RequirementRow } from "@/server/admin/data";

interface ProductOption {
  id: string;
  name: string;
}

const FIELD_TYPES = ["TEXT", "TEXTAREA", "SELECT", "FILE", "URL", "EMAIL", "PHONE"] as const;

export function RequirementsManager({
  requirements,
  products,
}: {
  requirements: RequirementRow[];
  products: ProductOption[];
}) {
  const router = useRouter();
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [label, setLabel] = useState("");
  const [fieldType, setFieldType] = useState<(typeof FIELD_TYPES)[number]>("TEXT");
  const [required, setRequired] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!productId) return setError("Select a product.");
    if (!label.trim()) return setError("Label is required.");
    setSaving(true);
    try {
      const res = await createRequirement({ productId, label: label.trim(), fieldType, required });
      if (res.ok) {
        setLabel("");
        setRequired(false);
        router.refresh();
      } else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteRequirement(id);
    router.refresh();
  };

  const columns: Column<RequirementRow>[] = [
    { key: "productName", header: "Product", render: (row) => <span className="text-xs font-medium text-[var(--foreground)]">{row.productName}</span> },
    { key: "label", header: "Label", render: (row) => <span className="text-xs text-[var(--foreground)]">{row.label}{row.required ? <span className="text-[var(--destructive)]"> *</span> : null}</span> },
    { key: "fieldType", header: "Type", render: (row) => <span className="text-xs text-[var(--muted-foreground)] capitalize">{row.fieldType.toLowerCase()}</span> },
    { key: "sortOrder", header: "Order", render: (row) => <span className="font-mono text-xs">{row.sortOrder}</span> },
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
    <div className="space-y-5 max-w-4xl">
      {error ? <div className="rounded-[var(--radius-control)] bg-[var(--danger-subtle)] px-3 py-2 text-xs text-[var(--destructive)]">{error}</div> : null}
      <Card className="p-5">
        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
          <Select label="Product" value={productId} onChange={(e) => setProductId(e.target.value)}>
            {products.length === 0 ? <option value="">No products</option> : products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Select>
          <Input label="Label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Domain name" />
          <Select label="Field Type" value={fieldType} onChange={(e) => setFieldType(e.target.value as (typeof FIELD_TYPES)[number])}>
            {FIELD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
          <div className="flex items-end gap-3">
            <label className="flex items-center gap-2 pb-2.5 cursor-pointer">
              <input type="checkbox" checked={required} onChange={(e) => setRequired(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
              <span className="text-xs text-[var(--foreground)]">Required</span>
            </label>
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Add
            </Button>
          </div>
        </form>
      </Card>
      <Card className="p-5">
        <DataTable columns={columns} data={requirements} rowKey={(row) => row.id} emptyMessage="No requirements defined yet." />
      </Card>
    </div>
  );
}