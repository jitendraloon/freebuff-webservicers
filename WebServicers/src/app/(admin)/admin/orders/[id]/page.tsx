import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Receipt } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate, formatMoney } from "@/lib/formatters";
import { requireAdmin } from "@/server/admin/auth";
import { getAdminOrderDetail } from "@/server/admin/data";
import { StatusBadge } from "../../_components/StatusBadge";
import { OrderStatusControl } from "./_components/OrderStatusControl";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const order = await getAdminOrderDetail(id);
  if (!order) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Order ${order.reference}`}
        subtitle={`Placed ${formatDate(order.createdAt)}`}
        actions={
          <Link href="/admin/orders">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              All Orders
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <span className="text-[11px] text-[var(--muted-foreground)]">Status</span>
          <div className="mt-2"><StatusBadge status={order.status} /></div>
        </Card>
        <Card className="p-4">
          <span className="text-[11px] text-[var(--muted-foreground)]">Total</span>
          <div className="mt-1.5 text-lg font-semibold font-mono text-[var(--foreground)]">{formatMoney(order.totalCents, order.currency)}</div>
        </Card>
        <Card className="p-4">
          <span className="text-[11px] text-[var(--muted-foreground)]">Customer</span>
          <div className="mt-1.5 text-xs font-medium text-[var(--foreground)]">{order.customer.name}</div>
          <div className="text-[11px] text-[var(--muted-foreground)]">{order.customer.email}</div>
        </Card>
        <Card className="p-4">
          <span className="text-[11px] text-[var(--muted-foreground)]">Update Status</span>
          <div className="mt-2"><OrderStatusControl orderId={order.id} status={order.status} /></div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2 space-y-4">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Order Items</h3>
          <div className="space-y-2.5">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/50 p-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <FileText className="h-4 w-4 text-[var(--primary-text)] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[var(--foreground)] truncate">{item.productName}</div>
                    <div className="text-[11px] text-[var(--muted-foreground)]">
                      {item.packageName ? `${item.packageName} · ` : ""}Qty {item.quantity}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-xs font-medium shrink-0">{formatMoney(item.unitPriceCents, order.currency)}</span>
              </div>
            ))}
          </div>
          {order.notes ? (
            <div className="pt-3 border-t border-[var(--border)]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Notes</div>
              <p className="mt-1 text-xs text-[var(--foreground)] whitespace-pre-wrap">{order.notes}</p>
            </div>
          ) : null}
        </Card>

        <div className="space-y-5">
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Invoices</h3>
            {order.invoices.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">No invoices linked.</p>
            ) : (
              <div className="space-y-2">
                {order.invoices.map((inv) => (
                  <Link key={inv.id} href={`/admin/billing/${inv.id}`} className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/50 p-2.5 no-underline hover:bg-[var(--muted)]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Receipt className="h-3.5 w-3.5 text-[var(--primary-text)] shrink-0" />
                      <span className="font-mono text-xs font-medium text-[var(--primary-text)] truncate">{inv.invoiceNumber}</span>
                    </div>
                    <StatusBadge status={inv.status} size="sm" />
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Services</h3>
            {order.services.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">No active services.</p>
            ) : (
              <div className="space-y-2">
                {order.services.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--foreground)] capitalize">{s.status.toLowerCase()}</span>
                    <span className="text-[var(--muted-foreground)]">{s.cycle}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}