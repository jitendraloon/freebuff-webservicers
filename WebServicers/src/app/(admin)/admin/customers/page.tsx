import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listLeads } from "@/server/admin/data";
import { LeadsManager } from "./_components/LeadsManager";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  await requireAdmin();
  const leads = await listLeads();
  return (
    <div className="space-y-6">
      <PageHeader title="Manage Customers" subtitle="Track inbound leads and move them through your sales pipeline." />
      <LeadsManager leads={leads} />
    </div>
  );
}