import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listCategories } from "@/server/admin/data";
import { ProductCreateForm } from "./_components/ProductCreateForm";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  await requireAdmin();
  const categories = await listCategories();
  return (
    <div className="space-y-6">
      <PageHeader title="Create Product" subtitle="Add a product with pricing packages to the catalog." />
      <ProductCreateForm categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
    </div>
  );
}