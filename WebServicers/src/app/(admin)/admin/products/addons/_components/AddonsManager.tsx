"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { formatMoney } from "@/lib/formatters";
import { createAddon, deleteAddon } from "@/app/(admin)/admin/_actions";
import type { AddonRow } from "@/server/admin/data";

interface ProductOption {
  id: string;
  name: string;
}

export function AddonsManager({
  addons,
  products,
}: {
  addons: AddonRow[];
  products: ProductOption[];
}) {
  const router = useRouter();
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("0");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!productId) return setError("Select a product.");
    if (!name.trim()) return setError("Name is required.");
    setSaving(true);
    try {
      const res = await createAddon({
        productId,
        name: name.trim(),
        priceCents: Math.round(Number.parseFloat(price || "0") * 100),
        description: description || undefined,
      });
      if (res.ok) {
        setName("");
        setPrice("0");
        setDescription("");
        router.refresh();
      } else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteAddon(id);
    router.refresh();
  };

  const columns: Column<AddonRow>[] = [
    { key: "productName", header: "Product", render: (row) => <span className="text-xs font-medium text-[var(--foreground)]">{row.productName}</span> },
    { key: "name", header: "Name", render: (row) => <span className="text-xs text-[var(--foreground)]">{row.name}</span> },
    { key: "priceCents", header: "Price", render: (row) => <span className="font-mono text-xs font-medium">{formatMoney(row.priceCents, "USD")}</span> },
    { key: "description", header: "Description", render: (row) => <span className="text-xs text-[var(--muted-foreground)] truncate max-w-[220px] block">{row.description ?? "—"}</span> },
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
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Priority support" />
          <Input label="Price (USD)" type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
          <div className="flex items-end gap-2">
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Add
            </Button>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description" />
          </div>
        </form>
      </Card>
      <Card className="p-5">
        <DataTable columns={columns} data={addons} rowKey={(row) => row.id} emptyMessage="No add-ons defined yet." />
      </Card>
    </div>
  );
}