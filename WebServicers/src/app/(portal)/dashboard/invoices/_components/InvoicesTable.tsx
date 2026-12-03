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
import type { InvoiceListItem } from "@/server/dashboard/data";
import { StatusBadge } from "../../_components/StatusBadge";

const INVOICE_TABS: Array<{ value: "ALL" | InvoiceStatus; label: string }> = [
  { value: "ALL", label: "All Invoices" },
  { value: "UNPAID", label: "Unpaid" },
  { value: "PAID", label: "Paid" },
  { value: "OVERDUE", label: "Overdue" },
  { value: "DRAFT", label: "Draft" },
];

export function InvoicesTable({ invoices }: { invoices: InvoiceListItem[] }) {
  const [statusFilter, setStatusFilter] = useState<"ALL" | InvoiceStatus>("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== "ALL" && inv.status !== statusFilter) return false;
      if (!q) return true;
      return inv.invoiceNumber.toLowerCase().includes(q);
    });
  }, [invoices, statusFilter, query]);

  const columns: Column<InvoiceListItem>[] = [
    {
      key: "invoiceNumber",
      header: "Invoice #",
      render: (row) => (
        <Link
          href={`/dashboard/invoices/${row.id}`}
          className="font-mono text-xs font-semibold text-[var(--primary-text)] hover:underline"
        >
          {row.invoiceNumber}
        </Link>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      key: "totalCents",
      header: "Amount",
      render: (row) => (
        <span className="font-mono text-xs font-semibold">{formatMoney(row.totalCents, row.currency)}</span>
      ),
    },
    {
      key: "dueAt",
      header: "Due Date",
      render: (row) => (
        <span className="text-xs text-[var(--muted-foreground)]">
          {row.dueAt ? formatDate(row.dueAt) : "—"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          {row.status === "UNPAID" || row.status === "OVERDUE" ? (
            <Link href={`/dashboard/invoices/${row.id}?pay=1`}>
              <Button variant="primary" size="xs">
                Pay Now
              </Button>
            </Link>
          ) : null}
          <Link href={`/dashboard/invoices/${row.id}`}>
            <Button variant="outline" size="xs">
              View
              <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
      ),
    },
  ];

  return (
    <Card className="p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as "ALL" | InvoiceStatus)}>
          <TabsList className="flex-wrap">
            {INVOICE_TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--muted-foreground)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search invoice #..."
            className="pl-8"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(row) => row.id}
        emptyMessage="No invoices match your filter."
      />
    </Card>
  );
}