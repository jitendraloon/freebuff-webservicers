import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate, formatMoney } from "@/lib/formatters";
import {
  requireUser,
  getInvoiceDetail,
  getBalanceCents,
  listEnabledGateways,
} from "@/server/dashboard/data";
import { StatusBadge } from "../../_components/StatusBadge";
import { PayInvoiceButton } from "./_components/PayInvoiceButton";

export const dynamic = "force-dynamic";

export default async function PortalInvoiceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pay?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const [invoice, balanceCents, gateways] = await Promise.all([
    getInvoiceDetail(user.id, id),
    getBalanceCents(user.id, "USD"),
    listEnabledGateways(),
  ]);
  if (!invoice) notFound();

  const canPay = invoice.status === "UNPAID" || invoice.status === "OVERDUE";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Invoice ${invoice.invoiceNumber}`}
        subtitle={`Issued ${formatDate(invoice.createdAt)}${invoice.dueAt ? ` · Due ${formatDate(invoice.dueAt)}` : ""}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/dashboard/invoices">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-3.5 w-3.5" />
                All Invoices
              </Button>
            </Link>
            <a href={`/api/invoices/${invoice.id}/download`} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm">
                <Download className="h-3.5 w-3.5" />
                Download
              </Button>
            </a>
            {canPay ? (
              <PayInvoiceButton
                invoiceId={invoice.id}
                totalCents={invoice.totalCents}
                currency={invoice.currency}
                gateways={gateways}
                walletCents={balanceCents}
                autoOpen={sp.pay === "1"}
              />
            ) : null}
          </div>
        }
      />

      {/* Printable Invoice Card */}
      <Card className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="text-base font-bold tracking-tight text-[var(--foreground)]">WebServicers</div>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">{user.email}</p>
          </div>
          <div className="sm:text-right">
            <div className="flex items-center sm:justify-end gap-2">
              <span className="font-mono text-sm font-semibold text-[var(--foreground)]">
                {invoice.invoiceNumber}
              </span>
              <StatusBadge status={invoice.status} />
            </div>
            <div className="mt-2 space-y-0.5 text-xs text-[var(--muted-foreground)]">
              <div>Issued: {formatDate(invoice.createdAt)}</div>
              {invoice.dueAt ? <div>Due: {formatDate(invoice.dueAt)}</div> : null}
              {invoice.paidAt ? (
                <div className="text-[var(--success)] font-medium">Paid: {formatDate(invoice.paidAt)}</div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              Bill To
            </div>
            <div className="mt-1.5 text-sm font-semibold text-[var(--foreground)]">{user.name}</div>
            <div className="text-xs text-[var(--muted-foreground)]">{user.email}</div>
          </div>
          <div className="sm:text-right">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              Related Order
            </div>
            <div className="mt-1.5">
              {invoice.orderReference ? (
                <span className="font-mono text-xs font-semibold text-[var(--primary-text)]">
                  {invoice.orderReference}
                </span>
              ) : (
                <span className="text-xs text-[var(--muted-foreground)]">—</span>
              )}
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="overflow-x-auto border border-[var(--border)] rounded-[var(--radius-control)]">
          <table className="cpki-table">
            <thead>
              <tr>
                <th>Description</th>
                <th className="text-right">Qty</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td className="text-xs font-medium text-[var(--foreground)]">{item.description}</td>
                  <td className="text-right font-mono text-xs">{item.quantity}</td>
                  <td className="text-right font-mono text-xs font-medium">
                    {formatMoney(item.amountCents, invoice.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-full max-w-xs space-y-2 text-xs">
            <div className="flex items-center justify-between text-[var(--muted-foreground)]">
              <span>Subtotal</span>
              <span className="font-mono">{formatMoney(invoice.subtotalCents, invoice.currency)}</span>
            </div>
            {invoice.discountCents > 0 ? (
              <div className="flex items-center justify-between text-[var(--success)]">
                <span>Discount</span>
                <span className="font-mono">-{formatMoney(invoice.discountCents, invoice.currency)}</span>
              </div>
            ) : null}
            <div className="flex items-center justify-between text-[var(--muted-foreground)]">
              <span>Tax</span>
              <span className="font-mono">{formatMoney(invoice.taxCents, invoice.currency)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-[var(--border)] pt-2 text-sm font-semibold text-[var(--foreground)]">
              <span>Total</span>
              <span className="font-mono">{formatMoney(invoice.totalCents, invoice.currency)}</span>
            </div>
          </div>
        </div>

        {/* Payment history */}
        {invoice.payments.length > 0 ? (
          <div className="pt-4 border-t border-[var(--border)]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] mb-2">
              Payment History
            </div>
            <div className="space-y-1.5">
              {invoice.payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-xs">
                  <span className="text-[var(--foreground)]">
                    {p.gateway} · {formatDate(p.createdAt)}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-medium">{formatMoney(p.amountCents, invoice.currency)}</span>
                    <StatusBadge status={p.status} size="sm" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  );
}