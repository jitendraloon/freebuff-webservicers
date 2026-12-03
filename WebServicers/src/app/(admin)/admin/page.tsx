import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  HeadphonesIcon,
  Layers,
  Package,
  Plus,
  Receipt,
  ShoppingBag,
  Tag,
  Users,
  Wallet,
} from "lucide-react";
import { Card, CardInsight } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate, formatMoney } from "@/lib/formatters";
import { getAdminOverview, type AdminOverview } from "@/server/admin/data";
import { StatusBadge } from "./_components/StatusBadge";

export const dynamic = "force-dynamic";

type OrderRow = AdminOverview["recentOrders"][number];
type TicketRow = AdminOverview["recentTickets"][number];
type InvoiceRow = AdminOverview["recentInvoices"][number];

const SHORTCUTS = [
  { label: "Create Order", href: "/admin/orders/new", icon: Plus, desc: "Manual order & invoice" },
  { label: "Products", href: "/admin/products", icon: Layers, desc: "Catalog & packages" },
  { label: "Categories", href: "/admin/products/categories", icon: Package, desc: "Organize catalog" },
  { label: "Invoices & Payments", href: "/admin/billing", icon: Receipt, desc: "Settle & track" },
  { label: "Coupons & Promos", href: "/admin/coupons", icon: Tag, desc: "Discount rules" },
  { label: "Manage Customers", href: "/admin/customers", icon: Users, desc: "Leads & inquiries" },
  { label: "Support Inbox", href: "/admin/support", icon: HeadphonesIcon, desc: "Ticket triage" },
  { label: "Integration Hub", href: "/admin/integrations", icon: CreditCard, desc: "Credentials vault" },
];

export default async function AdminOverviewPage() {
  const data = await getAdminOverview();

  const orderColumns: Column<OrderRow>[] = [
    {
      key: "reference",
      header: "Order",
      render: (row) => (
        <Link href={`/admin/orders/${row.id}`} className="font-mono text-xs font-medium text-[var(--primary-text)] hover:underline">
          {row.reference}
        </Link>
      ),
    },
    { key: "customer", header: "Customer", render: (row) => <span className="text-xs text-[var(--foreground)]">{row.customer}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} size="sm" /> },
    {
      key: "totalCents",
      header: "Amount",
      render: (row) => <span className="font-mono text-xs font-medium">{formatMoney(row.totalCents, row.currency)}</span>,
    },
    { key: "createdAt", header: "Date", render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{formatDate(row.createdAt)}</span> },
  ];

  const ticketColumns: Column<TicketRow>[] = [
    {
      key: "ticketNumber",
      header: "Ticket",
      render: (row) => (
        <Link href={`/admin/support/${row.id}`} className="font-mono text-xs font-medium text-[var(--primary-text)] hover:underline">
          {row.ticketNumber}
        </Link>
      ),
    },
    { key: "subject", header: "Subject", render: (row) => <span className="text-xs text-[var(--foreground)] truncate max-w-[220px] block">{row.subject}</span> },
    { key: "customer", header: "Customer", render: (row) => <span className="text-xs text-[var(--foreground)]">{row.customer}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} size="sm" /> },
  ];

  const invoiceColumns: Column<InvoiceRow>[] = [
    {
      key: "invoiceNumber",
      header: "Invoice",
      render: (row) => (
        <Link href={`/admin/billing/${row.id}`} className="font-mono text-xs font-medium text-[var(--primary-text)] hover:underline">
          {row.invoiceNumber}
        </Link>
      ),
    },
    { key: "customer", header: "Customer", render: (row) => <span className="text-xs text-[var(--foreground)]">{row.customer}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} size="sm" /> },
    {
      key: "totalCents",
      header: "Amount",
      render: (row) => <span className="font-mono text-xs font-medium">{formatMoney(row.totalCents, row.currency)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Overview"
        subtitle="Unified operations console for orders, catalog, billing, clients, and support."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/admin/orders/new">
              <Button variant="primary" size="sm">
                <Plus className="h-3.5 w-3.5" />
                New Order
              </Button>
            </Link>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--muted-foreground)]">Collected Revenue</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-[var(--success-subtle)] text-[var(--success)]">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-semibold tracking-tight font-mono text-[var(--foreground)]">
            {formatMoney(data.revenue.paidCents, "USD")}
          </div>
          <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">Paid invoices</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--muted-foreground)]">Outstanding</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-[var(--warning-subtle)] text-[var(--warning)]">
              <CreditCard className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-semibold tracking-tight font-mono text-[var(--foreground)]">
            {formatMoney(data.revenue.outstandingCents, "USD")}
          </div>
          <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">{data.revenue.outstandingCount} unpaid</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--muted-foreground)]">Open Orders</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent)] text-[var(--primary-text)]">
              <ShoppingBag className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            {data.orders.pending + data.orders.inProgress}
          </div>
          <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
            {data.orders.pending} pending · {data.orders.inProgress} in progress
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
            {data.tickets.open}
          </div>
          <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">of {data.tickets.total} total</p>
        </Card>
      </div>

      {/* Shortcuts + Catalog/Clients summary */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Quick Actions</h3>
            <span className="text-xs text-[var(--muted-foreground)]">Manage the platform</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SHORTCUTS.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="no-underline">
                  <Card className="p-4 h-full transition-colors hover:border-[var(--primary)]">
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] bg-[var(--secondary)] text-[var(--primary-text)]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h4 className="text-xs font-semibold text-[var(--foreground)]">{item.label}</h4>
                        <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">{item.desc}</p>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        <CardInsight className="p-5 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--insight-foreground)]">
              <CheckCircle2 className="h-4 w-4" />
              Platform Snapshot
            </span>
            <div className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--muted-foreground)]">Registered Users</span>
                <span className="font-mono font-semibold text-[var(--foreground)]">{data.clients.users}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--muted-foreground)]">Leads</span>
                <span className="font-mono font-semibold text-[var(--foreground)]">{data.clients.leads}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--muted-foreground)]">Products</span>
                <span className="font-mono font-semibold text-[var(--foreground)]">
                  {data.catalog.activeProducts}/{data.catalog.products} active
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--muted-foreground)]">Completed Orders</span>
                <span className="font-mono font-semibold text-[var(--foreground)]">{data.orders.completed}</span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--insight-border)] flex items-center justify-between">
            <span className="text-[11px] text-[var(--insight-foreground)]">Live database</span>
            <Link href="/admin/users">
              <Button variant="outline" size="xs">
                Users
                <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
        </CardInsight>
      </div>

      {/* Recent Orders + Tickets */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Recent Orders</h3>
              <p className="text-xs text-[var(--muted-foreground)]">Latest orders across all customers</p>
            </div>
            <Link href="/admin/orders">
              <Button variant="ghost" size="xs">
                View all
                <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
          <DataTable columns={orderColumns} data={data.recentOrders} rowKey={(row) => row.id} emptyMessage="No orders yet." />
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Recent Tickets</h3>
              <p className="text-xs text-[var(--muted-foreground)]">Latest support requests</p>
            </div>
            <Link href="/admin/support">
              <Button variant="ghost" size="xs">
                View all
                <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
          <DataTable columns={ticketColumns} data={data.recentTickets} rowKey={(row) => row.id} emptyMessage="No tickets yet." />
        </Card>
      </div>

      {/* Recent Invoices */}
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Recent Invoices</h3>
            <p className="text-xs text-[var(--muted-foreground)]">Latest billing activity</p>
          </div>
          <Link href="/admin/billing">
            <Button variant="ghost" size="xs">
              View all
              <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
        <DataTable columns={invoiceColumns} data={data.recentInvoices} rowKey={(row) => row.id} emptyMessage="No invoices yet." />
      </Card>
    </div>
  );
}