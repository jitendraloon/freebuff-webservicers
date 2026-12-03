import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listIntegrationsForAdmin } from "@/server/admin/data";
import { IntegrationsManager } from "./_components/IntegrationsManager";

export const dynamic = "force-dynamic";

export default async function AdminIntegrationsPage() {
  await requireAdmin();
  const integrations = await listIntegrationsForAdmin();
  return (
    <div className="space-y-6">
      <PageHeader title="Integration Hub" subtitle="Configure payment gateways, SSO, email, storage, and captcha providers. Credentials are encrypted in the central vault." />
      <IntegrationsManager integrations={integrations} />
    </div>
  );
}