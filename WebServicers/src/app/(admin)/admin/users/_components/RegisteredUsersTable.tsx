"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { formatDate } from "@/lib/formatters";
import type { RegisteredUserRow } from "@/server/admin/data";
import { StatusBadge } from "../../_components/StatusBadge";

export function RegisteredUsersTable({ users }: { users: RegisteredUserRow[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q),
    );
  }, [users, query]);

  const columns: Column<RegisteredUserRow>[] = [
    {
      key: "name",
      header: "User",
      render: (row) => (
        <div>
          <div className="text-xs font-medium text-[var(--foreground)]">{row.name}</div>
          <div className="text-[11px] text-[var(--muted-foreground)]">{row.email}</div>
        </div>
      ),
    },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} size="sm" /> },
    {
      key: "emailVerified",
      header: "Email",
      render: (row) => (
        <span className={`text-xs ${row.emailVerified ? "text-[var(--success)]" : "text-[var(--muted-foreground)]"}`}>
          {row.emailVerified ? "Verified" : "Unverified"}
        </span>
      ),
    },
    {
      key: "twoFactorEnabled",
      header: "2FA",
      render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{row.twoFactorEnabled ? "On" : "Off"}</span>,
    },
    { key: "orderCount", header: "Orders", render: (row) => <span className="font-mono text-xs">{row.orderCount}</span> },
    { key: "createdAt", header: "Joined", render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{formatDate(row.createdAt)}</span> },
    { key: "lastLoginAt", header: "Last Login", render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{row.lastLoginAt ? formatDate(row.lastLoginAt) : "—"}</span> },
  ];

  return (
    <Card className="p-5 space-y-4">
      <div className="relative w-full sm:w-72">
        <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--muted-foreground)]" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search users..." className="pl-8" />
      </div>
      <DataTable columns={columns} data={filtered} rowKey={(row) => row.id} emptyMessage="No registered users yet." />
    </Card>
  );
}