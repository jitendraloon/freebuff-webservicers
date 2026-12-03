import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listAllRequirements, listProductsLite } from "@/server/admin/data";
import { RequirementsManager } from "./_components/RequirementsManager";

export const dynamic = "force-dynamic";

export default async function AdminRequirementsPage() {
  await requireAdmin();
  const [requirements, products] = await Promise.all([listAllRequirements(), listProductsLite()]);
  return (
    <div className="space-y-6">
      <PageHeader title="Product Requirements" subtitle="Define the information customers must provide when ordering a product." />
      <RequirementsManager requirements={requirements} products={products} />
    </div>
  );
}