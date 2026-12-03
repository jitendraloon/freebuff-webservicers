import Link from "next/link";
import { CheckCircle2, CreditCard, Receipt, Wallet } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatMoney } from "@/lib/formatters";
import { requireUser, listInvoices, getBalanceCents } from "@/server/dashboard/data";
import { InvoicesTable } from "./_components/InvoicesTable";

export const dynamic = "force-dynamic";

export default async function PortalInvoicesPage() {
  const user = await requireUser();
  const [invoices, balanceCents] = await Promise.all([
    listInvoices(user.id),
    getBalanceCents(user.id, "USD"),
  ]);

  const outstandingCents = invoices
    .filter((i) => i.status === "UNPAID" || i.status === "OVERDUE")
    .reduce((sum, i) => sum + i.totalCents, 0);
  const totalPaidCents = invoices
    .filter((i) => i.status === "PAID")
    .reduce((sum, i) => sum + i.totalCents, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        subtitle="Review invoices, settle balances, and download official receipts."
        actions={
          <Link href="/dashboard/balance">
            <Button variant="outline" size="sm">
              <Wallet className="h-3.5 w-3.5" />
              Wallet: {formatMoney(balanceCents, "USD")}
            </Button>
          </Link>
        }
      />

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-[var(--muted-foreground)]">Outstanding Due</span>
            <div className="mt-1 text-xl font-semibold font-mono text-[var(--foreground)]">
              {formatMoney(outstandingCents, "USD")}
            </div>
          </div>
          <CreditCard className="h-5 w-5 text-[var(--warning)]" />
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-[var(--muted-foreground)]">Total Paid</span>
            <div className="mt-1 text-xl font-semibold font-mono text-[var(--foreground)]">
              {formatMoney(totalPaidCents, "USD")}
            </div>
          </div>
          <CheckCircle2 className="h-5 w-5 text-[var(--success)]" />
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-[var(--muted-foreground)]">Total Invoices</span>
            <div className="mt-1 text-xl font-semibold text-[var(--foreground)]">{invoices.length}</div>
          </div>
          <Receipt className="h-5 w-5 text-[var(--primary-text)]" />
        </Card>
      </div>

      <InvoicesTable invoices={invoices} />
    </div>
  );
}