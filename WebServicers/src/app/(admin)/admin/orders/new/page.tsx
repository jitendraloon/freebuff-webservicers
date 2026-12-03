import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listOrderableProducts } from "@/server/dashboard/data";
import { listUsersLite } from "@/server/admin/data";
import { AdminOrderBuilder } from "./_components/AdminOrderBuilder";

export const dynamic = "force-dynamic";

export default async function AdminNewOrderPage() {
  await requireAdmin();
  const [products, users] = await Promise.all([listOrderableProducts(), listUsersLite()]);
  return (
    <div className="space-y-6">
      <PageHeader title="Create Order" subtitle="Create a manual order and invoice for a customer." />
      <AdminOrderBuilder products={products} users={users} />
    </div>
  );
}