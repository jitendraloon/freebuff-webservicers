import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { getCustomFields } from "@/server/admin/data";
import { CustomFieldsManager } from "./_components/CustomFieldsManager";

export const dynamic = "force-dynamic";

export default async function AdminCustomFieldsPage() {
  await requireAdmin();
  const fields = await getCustomFields();
  return (
    <div className="space-y-6">
      <PageHeader title="Custom Fields" subtitle="Define extra fields captured on support tickets." />
      <CustomFieldsManager fields={fields} />
    </div>
  );
}