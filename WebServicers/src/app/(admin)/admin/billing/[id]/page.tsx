import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CreditCard, Receipt } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate, formatMoney } from "@/lib/formatters";
import { requireAdmin } from "@/server/admin/auth";
import { getAdminInvoiceDetail } from "@/server/admin/data";
import { StatusBadge } from "../../_components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminInvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const invoice = await getAdminInvoiceDetail(id);
  if (!invoice) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Invoice ${invoice.invoiceNumber}`}
        subtitle={`Issued ${formatDate(invoice.createdAt)}`}
        actions={
          <Link href="/admin/billing">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              All Invoices
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <span className="text-[11px] text-[var(--muted-foreground)]">Status</span>
          <div className="mt-2"><StatusBadge status={invoice.status} /></div>
        </Card>
        <Card className="p-4">
          <span className="text-[11px] text-[var(--muted-foreground)]">Total</span>
          <div className="mt-1.5 text-lg font-semibold font-mono text-[var(--foreground)]">{formatMoney(invoice.totalCents, invoice.currency)}</div>
        </Card>
        <Card className="p-4">
          <span className="text-[11px] text-[var(--muted-foreground)]">Due Date</span>
          <div className="mt-1.5 text-xs font-medium text-[var(--foreground)]">{invoice.dueAt ? formatDate(invoice.dueAt) : "—"}</div>
        </Card>
        <Card className="p-4">
          <span className="text-[11px] text-[var(--muted-foreground)]">Paid At</span>
          <div className="mt-1.5 text-xs font-medium text-[var(--foreground)]">{invoice.paidAt ? formatDate(invoice.paidAt) : "Not paid"}</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2 space-y-4">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Line Items</h3>
          <div className="space-y-2.5">
            {invoice.items.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/50 p-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <Receipt className="h-4 w-4 text-[var(--primary-text)] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[var(--foreground)]">{item.description}</div>
                    <div className="text-[11px] text-[var(--muted-foreground)]">Qty {item.quantity}</div>
                  </div>
                </div>
                <span className="font-mono text-xs font-medium shrink-0">{formatMoney(item.amountCents, invoice.currency)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-1.5 border-t border-[var(--border)] pt-3 text-xs">
            <div className="flex justify-between text-[var(--muted-foreground)]"><span>Subtotal</span><span className="font-mono">{formatMoney(invoice.subtotalCents, invoice.currency)}</span></div>
            {invoice.discountCents > 0 ? <div className="flex justify-between text-[var(--muted-foreground)]"><span>Discount</span><span className="font-mono">−{formatMoney(invoice.discountCents, invoice.currency)}</span></div> : null}
            <div className="flex justify-between text-[var(--muted-foreground)]"><span>Tax</span><span className="font-mono">{formatMoney(invoice.taxCents, invoice.currency)}</span></div>
            <div className="flex justify-between text-sm font-semibold text-[var(--foreground)] pt-1"><span>Total</span><span className="font-mono">{formatMoney(invoice.totalCents, invoice.currency)}</span></div>
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Customer</h3>
            <div className="text-xs font-medium text-[var(--foreground)]">{invoice.customer.name}</div>
            <div className="text-[11px] text-[var(--muted-foreground)]">{invoice.customer.email}</div>
          </Card>

          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--foreground)] flex items-center gap-1.5"><CreditCard className="h-4 w-4" />Transactions</h3>
            {invoice.payments.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">No payment events recorded.</p>
            ) : (
              <div className="space-y-2">
                {invoice.payments.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/50 p-2.5">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[var(--foreground)] capitalize">{p.gateway}</div>
                      <div className="text-[11px] text-[var(--muted-foreground)]">{formatDate(p.createdAt)}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-xs font-medium">{formatMoney(p.amountCents, invoice.currency)}</div>
                      <div className="text-[11px] text-[var(--muted-foreground)]">{p.status}</div>
                    </div>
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