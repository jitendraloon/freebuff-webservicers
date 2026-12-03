import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, FileText, Receipt } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate, formatMoney } from "@/lib/formatters";
import { requireUser, getOrderDetail } from "@/server/dashboard/data";
import { StatusBadge } from "../../_components/StatusBadge";
import { OrderDetailTabs } from "./_components/OrderDetailTabs";

export const dynamic = "force-dynamic";

export default async function PortalOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const order = await getOrderDetail(user.id, id);
  if (!order) notFound();

  const overview = (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Card className="p-5 lg:col-span-2 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Order Items</h3>
          <p className="text-xs text-[var(--muted-foreground)]">Products and packages in this order</p>
        </div>
        <div className="space-y-2.5">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/50 p-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <FileText className="h-4 w-4 text-[var(--primary-text)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[var(--foreground)] truncate">
                    {item.productName}
                  </div>
                  <div className="text-[11px] text-[var(--muted-foreground)]">
                    {item.packageName ? `${item.packageName} · ` : ""}Qty {item.quantity}
                  </div>
                </div>
              </div>
              <span className="font-mono text-xs font-medium shrink-0">
                {formatMoney(item.unitPriceCents, order.currency)}
              </span>
            </div>
          ))}
        </div>

        {order.notes ? (
          <div className="pt-3 border-t border-[var(--border)]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              Notes
            </div>
            <p className="mt-1 text-xs text-[var(--foreground)] whitespace-pre-wrap">{order.notes}</p>
          </div>
        ) : null}
      </Card>

      <div className="space-y-5">
        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Order Progress</h3>
          <ol className="relative space-y-5 border-l border-[var(--border)] ml-2.5 pl-5">
            {[
              { label: "Order Intake", done: true, current: order.status === "PENDING" },
              { label: "In Progress", done: order.status === "IN_PROGRESS" || order.status === "COMPLETED", current: order.status === "IN_PROGRESS" },
              { label: "Completed", done: order.status === "COMPLETED", current: false },
            ].map((step, idx) => (
              <li key={idx} className="relative">
                <span
                  className={`absolute -left-[29px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full border ${
                    step.done
                      ? "bg-[var(--success-subtle)] border-[var(--success)] text-[var(--success)]"
                      : "bg-[var(--muted)] border-[var(--border)] text-[var(--muted-foreground)]"
                  }`}
                >
                  {step.done ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-2.5 w-2.5" />}
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--foreground)]">
                    {step.label}
                    {step.current ? (
                      <span className="ml-2 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-medium text-[var(--primary-text)]">
                        Current Stage
                      </span>
                    ) : null}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Invoices</h3>
          {order.invoices.length === 0 ? (
            <p className="text-xs text-[var(--muted-foreground)]">No invoices linked.</p>
          ) : (
            <div className="space-y-2">
              {order.invoices.map((inv) => (
                <Link
                  key={inv.id}
                  href={`/dashboard/invoices/${inv.id}`}
                  className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/50 p-2.5 no-underline hover:bg-[var(--muted)]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Receipt className="h-3.5 w-3.5 text-[var(--primary-text)] shrink-0" />
                    <span className="font-mono text-xs font-medium text-[var(--primary-text)] truncate">
                      {inv.invoiceNumber}
                    </span>
                  </div>
                  <StatusBadge status={inv.status} size="sm" />
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Order ${order.reference}`}
        subtitle={`Placed ${formatDate(order.createdAt)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/dashboard/orders">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-3.5 w-3.5" />
                All Orders
              </Button>
            </Link>
            {order.invoices[0] ? (
              <Link href={`/dashboard/invoices/${order.invoices[0].id}`}>
                <Button variant="primary" size="sm">
                  <Receipt className="h-3.5 w-3.5" />
                  View Invoice
                </Button>
              </Link>
            ) : null}
          </div>
        }
      />

      {/* Order Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="p-4">
          <span className="text-[11px] text-[var(--muted-foreground)]">Status</span>
          <div className="mt-2">
            <StatusBadge status={order.status} />
          </div>
        </Card>
        <Card className="p-4">
          <span className="text-[11px] text-[var(--muted-foreground)]">Order Total</span>
          <div className="mt-1.5 text-lg font-semibold font-mono text-[var(--foreground)]">
            {formatMoney(order.totalCents, order.currency)}
          </div>
        </Card>
        <Card className="p-4">
          <span className="text-[11px] text-[var(--muted-foreground)]">Placed On</span>
          <div className="mt-1.5 text-xs font-medium text-[var(--foreground)]">
            {formatDate(order.createdAt)}
          </div>
        </Card>
      </div>

      <OrderDetailTabs order={order} overview={overview} />
    </div>
  );
}