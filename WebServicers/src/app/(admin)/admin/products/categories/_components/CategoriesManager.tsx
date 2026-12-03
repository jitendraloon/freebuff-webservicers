"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { createCategory, deleteCategory } from "@/app/(admin)/admin/_actions";
import type { CategoryRow } from "@/server/admin/data";

export function CategoriesManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !slug.trim()) return setError("Name and slug are required.");
    setSaving(true);
    try {
      const res = await createCategory({ name: name.trim(), slug: slug.trim(), visible: true });
      if (res.ok) {
        setName("");
        setSlug("");
        router.refresh();
      } else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteCategory(id);
    router.refresh();
  };

  const columns: Column<CategoryRow>[] = [
    { key: "name", header: "Name", render: (row) => <span className="text-xs font-medium text-[var(--foreground)]">{row.name}</span> },
    { key: "slug", header: "Slug", render: (row) => <span className="font-mono text-xs text-[var(--muted-foreground)]">{row.slug}</span> },
    { key: "productCount", header: "Products", render: (row) => <span className="font-mono text-xs">{row.productCount}</span> },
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
        <form onSubmit={handleCreate} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1"><Input label="Name" value={name} onChange={(e) => { setName(e.target.value); if (!slug) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-")); }} /></div>
          <div className="flex-1"><Input label="Slug" value={slug} onChange={(e) => setSlug(e.target.value)} /></div>
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            Add
          </Button>
        </form>
      </Card>
      <Card className="p-5">
        <DataTable columns={columns} data={categories} rowKey={(row) => row.id} emptyMessage="No categories yet." />
      </Card>
    </div>
  );
}