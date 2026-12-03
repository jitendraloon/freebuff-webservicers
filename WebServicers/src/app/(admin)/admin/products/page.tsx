import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listAllProducts } from "@/server/admin/data";
import { AdminProductsTable } from "./_components/AdminProductsTable";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await requireAdmin();
  const products = await listAllProducts();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        subtitle="Manage your product catalog, packages, and availability."
        actions={
          <Link href="/admin/products/new">
            <Button variant="primary" size="sm"><Plus className="h-3.5 w-3.5" />Create Product</Button>
          </Link>
        }
      />
      <AdminProductsTable products={products} />
    </div>
  );
}