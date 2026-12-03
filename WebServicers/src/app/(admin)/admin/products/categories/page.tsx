import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listCategories } from "@/server/admin/data";
import { CategoriesManager } from "./_components/CategoriesManager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const categories = await listCategories();
  return (
    <div className="space-y-6">
      <PageHeader title="Product Categories" subtitle="Organize your catalog into categories." />
      <CategoriesManager categories={categories} />
    </div>
  );
}