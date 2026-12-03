"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Input } from "@/components/ui/Input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { formatDate } from "@/lib/formatters";
import type { TicketStatus } from "@/lib/constants";
import type { AdminTicketRow } from "@/server/admin/data";
import { StatusBadge } from "../../_components/StatusBadge";

const TABS: Array<{ value: "ALL" | TicketStatus; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "AWAITING_REPLY", label: "Awaiting" },
  { value: "RESOLVED", label: "Resolved" },
];

export function SupportInboxTable({ tickets }: { tickets: AdminTicketRow[] }) {
  const [statusFilter, setStatusFilter] = useState<"ALL" | TicketStatus>("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.ticketNumber.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.customerEmail.toLowerCase().includes(q)
      );
    });
  }, [tickets, statusFilter, query]);

  const columns: Column<AdminTicketRow>[] = [
    {
      key: "ticketNumber",
      header: "Ticket",
      render: (row) => (
        <Link href={`/admin/support/${row.id}`} className="font-mono text-xs font-semibold text-[var(--primary-text)] hover:underline">
          {row.ticketNumber}
        </Link>
      ),
    },
    { key: "subject", header: "Subject", render: (row) => <span className="text-xs text-[var(--foreground)] truncate max-w-[220px] block">{row.subject}</span> },
    {
      key: "customer",
      header: "Customer",
      render: (row) => (
        <div>
          <div className="text-xs font-medium text-[var(--foreground)]">{row.customerName}</div>
          <div className="text-[11px] text-[var(--muted-foreground)]">{row.customerEmail}</div>
        </div>
      ),
    },
    { key: "priority", header: "Priority", render: (row) => <StatusBadge status={row.priority} size="sm" /> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} size="sm" /> },
    { key: "assigneeName", header: "Assignee", render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{row.assigneeName ?? "Unassigned"}</span> },
    { key: "updatedAt", header: "Updated", render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{formatDate(row.updatedAt)}</span> },
    {
      key: "actions",
      header: "",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (row) => (
        <Link href={`/admin/support/${row.id}`}>
          <Button variant="outline" size="xs">
            Open
            <ArrowRight className="h-3 w-3" />
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <Card className="p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as "ALL" | TicketStatus)}>
          <TabsList className="flex-wrap">
            {TABS.map((t) => <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>)}
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--muted-foreground)]" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tickets..." className="pl-8" />
        </div>
      </div>
      <DataTable columns={columns} data={filtered} rowKey={(row) => row.id} emptyMessage="No tickets match your filter." />
    </Card>
  );
}