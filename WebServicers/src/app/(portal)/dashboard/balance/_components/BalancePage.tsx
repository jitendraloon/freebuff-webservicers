"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Plus,
  Search,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { formatDate, formatMoney } from "@/lib/formatters";
import { addFunds } from "@/app/(portal)/dashboard/_actions";
import type { MovementView } from "@/server/dashboard/data";
import { StatusBadge } from "../../_components/StatusBadge";

const AMOUNT_PRESETS = [25, 50, 100, 250, 500];

export interface BalanceGateway {
  slug: string;
  name: string;
}

export function BalancePage({
  balanceCents,
  movements,
  gateways,
}: {
  balanceCents: number;
  movements: MovementView[];
  gateways: BalanceGateway[];
}) {
  const router = useRouter();
  const [typeFilter, setTypeFilter] = useState<"ALL" | "CREDIT" | "DEBIT">("ALL");
  const [query, setQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [amountUsd, setAmountUsd] = useState("100");
  const [gateway, setGateway] = useState(gateways[0]?.slug ?? "wallet");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const totalCredited = useMemo(
    () => movements.filter((m) => m.type === "CREDIT").reduce((a, m) => a + m.amountCents, 0),
    [movements],
  );
  const totalDebited = useMemo(
    () => movements.filter((m) => m.type === "DEBIT").reduce((a, m) => a + m.amountCents, 0),
    [movements],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return movements.filter((m) => {
      if (typeFilter !== "ALL" && m.type !== typeFilter) return false;
      if (!q) return true;
      return (
        (m.reference ?? "").toLowerCase().includes(q) ||
        (m.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [movements, typeFilter, query]);

  const columns: Column<MovementView>[] = [
    {
      key: "createdAt",
      header: "Timestamp",
      render: (row) => (
        <span className="font-mono text-[11px] text-[var(--muted-foreground)]">
          {formatDate(row.createdAt, {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (row) => <StatusBadge status={row.type} size="sm" />,
    },
    {
      key: "reference",
      header: "Reference",
      render: (row) => (
        <span className="font-mono text-xs font-medium text-[var(--foreground)]">
          {row.reference ?? "—"}
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (row) => <span className="text-xs text-[var(--foreground)]">{row.description ?? "—"}</span>,
    },
    {
      key: "amountCents",
      header: "Amount",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (row) => (
        <span
          className={`font-mono text-xs font-semibold ${
            row.type === "CREDIT" ? "text-[var(--success)]" : "text-[var(--foreground)]"
          }`}
        >
          {row.type === "CREDIT" ? "+" : "-"}
          {formatMoney(row.amountCents, row.currency)}
        </span>
      ),
    },
  ];

  const handleAddFunds = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const parsed = Number.parseFloat(amountUsd);
    if (!Number.isFinite(parsed) || parsed < 5) {
      setError("Minimum deposit is $5.00.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await addFunds(Math.round(parsed * 100), gateway);
      if (res.ok) {
        if (res.data.credited) {
          setSuccess(`Added ${formatMoney(Math.round(parsed * 100), "USD")} to your wallet.`);
          setAddOpen(false);
          setSubmitting(false);
          router.refresh();
        } else {
          setAddOpen(false);
          setSubmitting(false);
          router.push(`/dashboard/invoices/${res.data.invoiceId}?pay=1`);
        }
      } else {
        setError(res.error);
        setSubmitting(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add funds.");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Balance"
        subtitle="Deposit funds, view your wallet ledger, and track credits, debits, refunds, and adjustments."
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setError(null);
              setSuccess(null);
              setAddOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Deposit Funds
          </Button>
        }
      />

      {success ? (
        <div className="flex items-center gap-2 rounded-[var(--radius-control)] border border-[var(--success)]/40 bg-[var(--success-subtle)] p-3 text-xs text-[var(--success)]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      ) : null}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4 flex items-center justify-between border-[var(--primary)]/30 bg-[var(--accent)]/40">
          <div>
            <span className="text-xs text-[var(--muted-foreground)]">Available Balance</span>
            <div className="mt-1 text-2xl font-bold font-mono text-[var(--foreground)]">
              {formatMoney(balanceCents, "USD")}
            </div>
            <span className="text-[11px] text-[var(--muted-foreground)]">Ready for instant checkout</span>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary)] text-white shadow-sm">
            <Wallet className="h-5 w-5" />
          </div>
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-[var(--muted-foreground)]">Total Credited</span>
            <div className="mt-1 text-xl font-semibold font-mono text-[var(--foreground)]">
              {formatMoney(totalCredited, "USD")}
            </div>
            <span className="text-[11px] text-[var(--muted-foreground)]">Deposits, refunds &amp; adjustments</span>
          </div>
          <ArrowDownLeft className="h-5 w-5 text-[var(--success)]" />
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-[var(--muted-foreground)]">Total Debited</span>
            <div className="mt-1 text-xl font-semibold font-mono text-[var(--foreground)]">
              {formatMoney(totalDebited, "USD")}
            </div>
            <span className="text-[11px] text-[var(--muted-foreground)]">Orders &amp; invoices settled</span>
          </div>
          <ArrowUpRight className="h-5 w-5 text-[var(--muted-foreground)]" />
        </Card>
      </div>

      {/* Ledger */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Transaction History</h3>
            <p className="text-xs text-[var(--muted-foreground)]">
              Deposits, deductions, refunds, and administrative adjustments.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Tabs value={typeFilter} onValueChange={(v) => setTypeFilter(v as "ALL" | "CREDIT" | "DEBIT")}>
              <TabsList>
                <TabsTrigger value="ALL">All</TabsTrigger>
                <TabsTrigger value="CREDIT">Credits</TabsTrigger>
                <TabsTrigger value="DEBIT">Debits</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative w-48">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--muted-foreground)]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ledger..."
                className="pl-8"
              />
            </div>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(row) => row.id}
          emptyMessage="No ledger movements found."
        />
      </Card>

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Deposit Funds into Wallet" maxWidth="540px">
        <form onSubmit={handleAddFunds} className="space-y-4">
          {error ? (
            <div className="rounded-[var(--radius-control)] bg-[var(--danger-subtle)] px-3 py-2 text-xs text-[var(--destructive)]">
              {error}
            </div>
          ) : null}
          <div>
            <label className="text-xs font-medium text-[var(--foreground)] block mb-1.5">
              Quick Amount Presets (USD)
            </label>
            <div className="flex flex-wrap gap-2">
              {AMOUNT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmountUsd(String(preset))}
                  className={`rounded-[var(--radius-control)] border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                    Number(amountUsd) === preset
                      ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--primary-text)]"
                      : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--muted)]"
                  }`}
                >
                  ${preset}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Deposit Amount (USD)"
            type="number"
            min={5}
            step="0.01"
            value={amountUsd}
            onChange={(e) => setAmountUsd(e.target.value)}
            hint="Minimum deposit: $5.00"
          />

          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">Payment Gateway</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {gateways.map((gw) => {
                const isSelected = gateway === gw.slug;
                return (
                  <button
                    key={gw.slug}
                    type="button"
                    onClick={() => setGateway(gw.slug)}
                    className={`flex flex-col items-start rounded-[var(--radius-control)] border p-2.5 text-left transition-colors ${
                      isSelected
                        ? "border-[var(--primary)] bg-[var(--accent)]"
                        : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)]"
                    }`}
                  >
                    <span className="text-xs font-semibold text-[var(--foreground)]">{gw.name}</span>
                    <span className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                      {gw.slug === "wallet" ? "Instant internal credit" : "Redirects to secure checkout"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--success)]" />
              Secure checkout
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={submitting}>
                {submitting ? "Processing..." : "Proceed"}
              </Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}