import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  HeadphonesIcon,
  Layers,
  Plus,
  Receipt,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { Card, CardInsight } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate, formatMoney } from "@/lib/formatters";
import { requireUser, getOverview, type OverviewOrderRow, type OverviewInvoiceRow } from "@/server/dashboard/data";
import { StatusBadge } from "./_components/StatusBadge";

export const dynamic = "force-dynamic";

const ACTION_LABELS: Record<string, string> = {
  ORDER_CREATED: "Placed a new order",
  TICKET_CREATED: "Opened a support ticket",
  WALLET_TOPUP: "Added wallet funds",
  PROFILE_UPDATED: "Updated profile",
  AUTH_OAUTH_LOGIN: "Signed in",
};

export default async function DashboardHomePage() {
  const user = await requireUser();
  const data = await getOverview(user.id, "USD");
  const firstName = user.name.split(" ")[0] || "there";

  const recentOrderColumns: Column<OverviewOrderRow>[] = [
    {
      key: "reference",
      header: "Order",
      render: (row) => (
        <Link
          href={`/dashboard/orders/${row.id}`}
          className="font-mono text-xs font-medium text-[var(--primary-text)] hover:underline"
        >
          {row.reference}
        </Link>
      ),
    },
    {
      key: "productName",
      header: "Service",
      render: (row) => (
        <div>
          <div className="font-medium text-[var(--foreground)] text-xs">{row.productName}</div>
          <div className="text-[11px] text-[var(--muted-foreground)]">
            {row.itemCount} item{row.itemCount === 1 ? "" : "s"}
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
      header: "Amount",
      render: (row) => (
        <span className="font-mono text-xs font-medium">
          {formatMoney(row.totalCents, row.currency)}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Date",
      render: (row) => (
        <span className="text-xs text-[var(--muted-foreground)]">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
  ];

  const invoiceColumns: Column<OverviewInvoiceRow>[] = [
    {
      key: "invoiceNumber",
      header: "Invoice",
      render: (row) => (
        <Link
          href={`/dashboard/invoices/${row.id}`}
          className="font-mono text-xs font-medium text-[var(--primary-text)] hover:underline"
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
        <span className="font-mono text-xs font-medium">
          {formatMoney(row.totalCents, row.currency)}
        </span>
      ),
    },
    {
      key: "dueAt",
      header: "Due",
      render: (row) => (
        <span className="text-xs text-[var(--muted-foreground)]">
          {row.dueAt ? formatDate(row.dueAt) : "—"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your orders, wallet balance, invoices, and support activity."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/dashboard/balance">
              <Button variant="outline" size="sm">
                <CreditCard className="h-3.5 w-3.5" />
                Add Funds
              </Button>
            </Link>
            <Link href="/dashboard/orders/new">
              <Button variant="primary" size="sm">
                <Plus className="h-3.5 w-3.5" />
                New Order
              </Button>
            </Link>
          </div>
        }
      />

      {/* Welcome Banner */}
      <Card className="p-5 bg-gradient-to-r from-[var(--accent)]/70 via-[var(--card)] to-[var(--insight-surface)]/70">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--card)] border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--primary-text)] mb-2">
              <CheckCircle2 className="h-3 w-3 text-[var(--success)]" />
              Account Active
            </div>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Welcome back, {firstName}
            </h2>
            <p className="mt-1 text-xs text-[var(--muted-foreground)] max-w-2xl">
              Manage your orders, track invoices, top up your wallet, and reach our support team — all from one portal.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/dashboard/support">
              <Button variant="outline" size="sm">
                <HeadphonesIcon className="h-3.5 w-3.5" />
                Support
              </Button>
            </Link>
            <Link href="/dashboard/orders/new">
              <Button variant="primary" size="sm">
                New Order
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--muted-foreground)]">Active Services</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent)] text-[var(--primary-text)]">
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            {data.activeServicesCount}
          </div>
          <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">In progress &amp; completed orders</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--muted-foreground)]">Open Orders</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-[var(--warning-subtle)] text-[var(--warning)]">
              <ShoppingBag className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            {data.openOrdersCount}
          </div>
          <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
            <Link href="/dashboard/orders" className="text-[var(--primary-text)] hover:underline">
              View order pipeline →
            </Link>
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--muted-foreground)]">Wallet Balance</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-[var(--success-subtle)] text-[var(--success)]">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-semibold tracking-tight font-mono text-[var(--foreground)]">
            {formatMoney(data.balanceCents, data.currency)}
          </div>
          <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
            <Link href="/dashboard/balance" className="text-[var(--primary-text)] hover:underline">
              Top up or view ledger →
            </Link>
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--muted-foreground)]">Open Tickets</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-[var(--lilac-subtle)] text-[var(--lilac-foreground)]">
              <HeadphonesIcon className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            {data.openTicketsCount}
          </div>
          <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
            <Link href="/dashboard/support" className="text-[var(--primary-text)] hover:underline">
              Open support desk →
            </Link>
          </p>
        </Card>
      </div>

      {/* Recent Orders + Account Activity */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Recent Orders</h3>
              <p className="text-xs text-[var(--muted-foreground)]">Your latest service orders</p>
            </div>
            <Link href="/dashboard/orders">
              <Button variant="ghost" size="xs">
                View all
                <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
          <DataTable
            columns={recentOrderColumns}
            data={data.orders.slice(0, 5)}
            rowKey={(row) => row.id}
            emptyMessage="No orders placed yet."
          />
        </Card>

        <CardInsight className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--insight-foreground)]">
                <Activity className="h-4 w-4" />
                Account Activity
              </span>
            </div>
            <div className="mt-3 space-y-2.5">
              {data.activity.length === 0 ? (
                <p className="text-xs text-[var(--muted-foreground)]">No recent activity recorded.</p>
              ) : (
                data.activity.slice(0, 5).map((a) => (
                  <div key={a.id} className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[var(--foreground)] truncate">
                        {ACTION_LABELS[a.action] ?? a.action}
                      </div>
                      <div className="text-[11px] text-[var(--muted-foreground)]">
                        {formatDate(a.createdAt, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--insight-border)] flex items-center justify-between">
            <span className="text-[11px] text-[var(--insight-foreground)]">
              {data.outstandingInvoicesCount} outstanding invoice{data.outstandingInvoicesCount === 1 ? "" : "s"}
            </span>
            <Link href="/dashboard/invoices">
              <Button variant="outline" size="xs">
                Review
                <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
        </CardInsight>
      </div>

      {/* Outstanding Invoices + Recent Transactions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Outstanding Invoices</h3>
              <p className="text-xs text-[var(--muted-foreground)]">
                {formatMoney(data.outstandingInvoicesTotalCents, data.currency)} due across {data.outstandingInvoicesCount} invoice(s)
              </p>
            </div>
            <Link href="/dashboard/invoices">
              <Button variant="ghost" size="xs">
                View all
                <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
          <DataTable
            columns={invoiceColumns}
            data={data.invoices.filter((i) => i.status === "UNPAID" || i.status === "OVERDUE").slice(0, 5)}
            rowKey={(row) => row.id}
            emptyMessage="No outstanding invoices."
          />
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Recent Transactions</h3>
              <p className="text-xs text-[var(--muted-foreground)]">Latest wallet movements</p>
            </div>
            <Receipt className="h-4 w-4 text-[var(--primary-text)]" />
          </div>
          <div className="space-y-2.5">
            {data.movements.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">No transactions yet.</p>
            ) : (
              data.movements.slice(0, 5).map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[var(--foreground)] truncate">
                      {m.description ?? (m.type === "CREDIT" ? "Credit" : "Debit")}
                    </div>
                    <div className="text-[11px] text-[var(--muted-foreground)]">
                      {formatDate(m.createdAt)}
                    </div>
                  </div>
                  <span
                    className={`font-mono text-xs font-semibold shrink-0 ${
                      m.type === "CREDIT" ? "text-[var(--success)]" : "text-[var(--foreground)]"
                    }`}
                  >
                    {m.type === "CREDIT" ? "+" : "-"}
                    {formatMoney(m.amountCents, m.currency)}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}