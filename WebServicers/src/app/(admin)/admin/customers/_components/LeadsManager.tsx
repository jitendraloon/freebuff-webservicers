"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { formatDate } from "@/lib/formatters";
import { createLead, updateLeadStatus } from "@/app/(admin)/admin/_actions";
import type { LeadRow } from "@/server/admin/data";
import { StatusBadge } from "../../_components/StatusBadge";

const STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "LOST"] as const;

export function LeadsManager({ leads }: { leads: LeadRow[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [source, setSource] = useState("Manual");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return setError("Name is required.");
    setSaving(true);
    try {
      const res = await createLead({ name: name.trim(), email: email || undefined, company: company || undefined, source });
      if (res.ok) {
        setName("");
        setEmail("");
        setCompany("");
        router.refresh();
      } else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (id: string, status: string) => {
    await updateLeadStatus(id, status);
    router.refresh();
  };

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        (l.email ?? "").toLowerCase().includes(q) ||
        (l.company ?? "").toLowerCase().includes(q),
    );
  }, [leads, query]);

  const columns: Column<LeadRow>[] = [
    {
      key: "name",
      header: "Lead",
      render: (row) => (
        <div>
          <div className="text-xs font-medium text-[var(--foreground)]">{row.name}</div>
          <div className="text-[11px] text-[var(--muted-foreground)]">{row.email ?? "—"}</div>
        </div>
      ),
    },
    { key: "company", header: "Company", render: (row) => <span className="text-xs text-[var(--foreground)]">{row.company ?? "—"}</span> },
    { key: "source", header: "Source", render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{row.source ?? "—"}</span> },
    { key: "status", header: "Stage", render: (row) => <StatusBadge status={row.status} size="sm" /> },
    { key: "createdAt", header: "Created", render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{formatDate(row.createdAt)}</span> },
    {
      key: "actions",
      header: "Move to",
      render: (row) => (
        <div className="w-32">
          <Select value={row.status} onChange={(e) => handleStatus(row.id, e.target.value)} className="!py-1 !text-xs">
            {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
          </Select>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {error ? <div className="rounded-[var(--radius-control)] bg-[var(--danger-subtle)] px-3 py-2 text-xs text-[var(--destructive)]">{error}</div> : null}
      <Card className="p-5">
        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Company" value={company} onChange={(e) => setCompany(e.target.value)} />
          <Input label="Source" value={source} onChange={(e) => setSource(e.target.value)} />
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            Add Lead
          </Button>
        </form>
      </Card>
      <Card className="p-5 space-y-4">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--muted-foreground)]" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search leads..." className="pl-8" />
        </div>
        <DataTable columns={columns} data={filtered} rowKey={(row) => row.id} emptyMessage="No leads yet." />
      </Card>
    </div>
  );
}