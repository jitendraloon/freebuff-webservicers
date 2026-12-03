"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { createPredefinedReply, deletePredefinedReply } from "@/app/(admin)/admin/_actions";
import type { PredefinedReplyRow } from "@/server/admin/data";

export function PredefinedRepliesManager({ replies }: { replies: PredefinedReplyRow[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !body.trim()) return setError("Name and body are required.");
    setSaving(true);
    try {
      const res = await createPredefinedReply({ name: name.trim(), body: body.trim() });
      if (res.ok) {
        setName("");
        setBody("");
        router.refresh();
      } else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deletePredefinedReply(id);
    router.refresh();
  };

  const columns: Column<PredefinedReplyRow>[] = [
    { key: "name", header: "Name", render: (row) => <span className="text-xs font-medium text-[var(--foreground)]">{row.name}</span> },
    { key: "body", header: "Body", render: (row) => <span className="text-xs text-[var(--muted-foreground)] truncate max-w-[360px] block">{row.body}</span> },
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
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Welcome message" />
          <Textarea label="Body" rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Response text..." />
          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Add Response
            </Button>
          </div>
        </form>
      </Card>
      <Card className="p-5">
        <DataTable columns={columns} data={replies} rowKey={(row) => row.id} emptyMessage="No predefined responses yet." />
      </Card>
    </div>
  );
}