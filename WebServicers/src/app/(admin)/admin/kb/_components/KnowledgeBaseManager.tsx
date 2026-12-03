"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { formatDate } from "@/lib/formatters";
import { createKbArticle, deleteKbArticle } from "@/app/(admin)/admin/_actions";
import type { KbRow } from "@/server/admin/data";

export function KnowledgeBaseManager({ articles }: { articles: KbRow[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("General");
  const [bodyHtml, setBodyHtml] = useState("");
  const [published, setPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !slug.trim() || !bodyHtml.trim()) return setError("Title, slug and body are required.");
    setSaving(true);
    try {
      const res = await createKbArticle({ title: title.trim(), slug: slug.trim(), category, bodyHtml, published });
      if (res.ok) {
        setTitle("");
        setSlug("");
        setBodyHtml("");
        setPublished(false);
        router.refresh();
      } else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteKbArticle(id);
    router.refresh();
  };

  const columns: Column<KbRow>[] = [
    { key: "title", header: "Title", render: (row) => <span className="text-xs font-medium text-[var(--foreground)]">{row.title}</span> },
    { key: "category", header: "Category", render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{row.category}</span> },
    {
      key: "published",
      header: "Published",
      render: (row) => (
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${row.published ? "bg-[var(--success-subtle)] text-[var(--success)]" : "bg-[var(--muted)] text-[var(--muted-foreground)]"}`}>
          {row.published ? "Published" : "Draft"}
        </span>
      ),
    },
    { key: "updatedAt", header: "Updated", render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{formatDate(row.updatedAt)}</span> },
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
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input label="Title" value={title} onChange={(e) => { setTitle(e.target.value); if (!slug) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-")); }} />
            <Input label="Slug" value={slug} onChange={(e) => setSlug(e.target.value)} />
            <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
              {["General", "Getting Started", "Billing", "Technical", "Account"].map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </div>
          <Textarea label="Body (HTML)" rows={4} value={bodyHtml} onChange={(e) => setBodyHtml(e.target.value)} placeholder="<p>Article content...</p>" />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
              <span className="text-xs text-[var(--foreground)]">Published</span>
            </label>
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Add Article
            </Button>
          </div>
        </form>
      </Card>
      <Card className="p-5">
        <DataTable columns={columns} data={articles} rowKey={(row) => row.id} emptyMessage="No knowledge base articles yet." />
      </Card>
    </div>
  );
}