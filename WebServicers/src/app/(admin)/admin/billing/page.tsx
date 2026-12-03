import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listAllInvoices } from "@/server/admin/data";
import { AdminInvoicesTable } from "./_components/AdminInvoicesTable";

export const dynamic = "force-dynamic";

export default async function AdminBillingPage() {
  await requireAdmin();
  const invoices = await listAllInvoices();
  return (
    <div className="space-y-6">
      <PageHeader title="Invoices & Payments" subtitle="Review invoices, track payment status, and inspect transactions." />
      <AdminInvoicesTable invoices={invoices} />
    </div>
  );
}