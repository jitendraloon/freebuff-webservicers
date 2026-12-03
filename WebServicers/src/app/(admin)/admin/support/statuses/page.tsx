import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { getCustomStatuses } from "@/server/admin/data";
import { CustomStatusesManager } from "./_components/CustomStatusesManager";

export const dynamic = "force-dynamic";

export default async function AdminCustomStatusesPage() {
  await requireAdmin();
  const statuses = await getCustomStatuses();
  return (
    <div className="space-y-6">
      <PageHeader title="Custom Statuses" subtitle="Define additional ticket statuses for your workflow." />
      <CustomStatusesManager statuses={statuses} />
    </div>
  );
}