import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listAllAddons, listProductsLite } from "@/server/admin/data";
import { AddonsManager } from "./_components/AddonsManager";

export const dynamic = "force-dynamic";

export default async function AdminAddonsPage() {
  await requireAdmin();
  const [addons, products] = await Promise.all([listAllAddons(), listProductsLite()]);
  return (
    <div className="space-y-6">
      <PageHeader title="Product Add-ons" subtitle="Offer optional extras customers can add to a product." />
      <AddonsManager addons={addons} products={products} />
    </div>
  );
}