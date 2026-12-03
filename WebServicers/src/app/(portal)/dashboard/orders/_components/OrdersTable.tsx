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
import type { OrderStatus } from "@/lib/constants";
import type { OrderListItem } from "@/server/dashboard/data";
import { StatusBadge } from "../../_components/StatusBadge";

const ORDER_TABS: Array<{ value: "ALL" | OrderStatus; label: string }> = [
  { value: "ALL", label: "All Orders" },
  { value: "PENDING", label: "Pending" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function OrdersTable({ orders }: { orders: OrderListItem[] }) {
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [query, setQuery] = useState("");

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((ord) => {
      if (statusFilter !== "ALL" && ord.status !== statusFilter) return false;
      if (!q) return true;
      return (
        ord.reference.toLowerCase().includes(q) ||
        ord.productName.toLowerCase().includes(q) ||
        (ord.packageName ?? "").toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, query]);

  const columns: Column<OrderListItem>[] = [
    {
      key: "reference",
      header: "Order Ref",
      render: (row) => (
        <Link
          href={`/dashboard/orders/${row.id}`}
          className="font-mono text-xs font-semibold text-[var(--primary-text)] hover:underline"
        >
          {row.reference}
        </Link>
      ),
    },
    {
      key: "productName",
      header: "Service & Package",
      render: (row) => (
        <div>
          <div className="text-xs font-medium text-[var(--foreground)]">{row.productName}</div>
          <div className="text-[11px] text-[var(--muted-foreground)]">
            {row.packageName ? `${row.packageName} · ` : ""}Qty {row.quantity}
          </div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      key: "totalCents",
      header: "Total",
      render: (row) => (
        <span className="font-mono text-xs font-medium">{formatMoney(row.totalCents, row.currency)}</span>
      ),
    },
    {
      key: "createdAt",
      header: "Created",
      render: (row) => (
        <span className="text-xs text-[var(--muted-foreground)]">{formatDate(row.createdAt)}</span>
      ),
    },
    {
      key: "actions",
      header: "",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (row) => (
        <Link href={`/dashboard/orders/${row.id}`}>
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
        <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as "ALL" | OrderStatus)}>
          <TabsList className="flex-wrap">
            {ORDER_TABS.map((tab) => (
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
            placeholder="Search reference or service..."
            className="pl-8"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredOrders}
        rowKey={(row) => row.id}
        emptyMessage="No orders match your current filter."
      />
    </Card>
  );
}