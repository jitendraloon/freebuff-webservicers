"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Input } from "@/components/ui/Input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { formatDate, formatMoney } from "@/lib/formatters";
import type { InvoiceStatus } from "@/lib/constants";
import type { AdminInvoiceRow } from "@/server/admin/data";
import { StatusBadge } from "../../_components/StatusBadge";

const TABS: Array<{ value: "ALL" | InvoiceStatus; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "UNPAID", label: "Unpaid" },
  { value: "PAID", label: "Paid" },
  { value: "OVERDUE", label: "Overdue" },
];

export function AdminInvoicesTable({ invoices }: { invoices: AdminInvoiceRow[] }) {
  const [statusFilter, setStatusFilter] = useState<"ALL" | InvoiceStatus>("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices.filter((i) => {
      if (statusFilter !== "ALL" && i.status !== statusFilter) return false;
      if (!q) return true;
      return (
        i.invoiceNumber.toLowerCase().includes(q) ||
        i.customerName.toLowerCase().includes(q) ||
        i.customerEmail.toLowerCase().includes(q)
      );
    });
  }, [invoices, statusFilter, query]);

  const columns: Column<AdminInvoiceRow>[] = [
    {
      key: "invoiceNumber",
      header: "Invoice",
      render: (row) => (
        <Link href={`/admin/billing/${row.id}`} className="font-mono text-xs font-semibold text-[var(--primary-text)] hover:underline">
          {row.invoiceNumber}
        </Link>
      ),
    },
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
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} size="sm" /> },
    {
      key: "totalCents",
      header: "Amount",
      render: (row) => <span className="font-mono text-xs font-medium">{formatMoney(row.totalCents, row.currency)}</span>,
    },
    { key: "createdAt", header: "Issued", render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{formatDate(row.createdAt)}</span> },
    {
      key: "actions",
      header: "",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (row) => (
        <Link href={`/admin/billing/${row.id}`}>
          <Button variant="outline" size="xs">
            Details
            <ArrowRight className="h-3 w-3" />
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <Card className="p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as "ALL" | InvoiceStatus)}>
          <TabsList className="flex-wrap">
            {TABS.map((t) => <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>)}
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--muted-foreground)]" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search invoice or customer..." className="pl-8" />
        </div>
      </div>
      <DataTable columns={columns} data={filtered} rowKey={(row) => row.id} emptyMessage="No invoices match your filter." />
    </Card>
  );
}