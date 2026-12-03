import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listAllOrders } from "@/server/admin/data";
import { AdminOrdersTable } from "./_components/AdminOrdersTable";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  await requireAdmin();
  const orders = await listAllOrders();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Browse Orders"
        subtitle="Review and manage all customer orders."
        actions={
          <Link href="/admin/orders/new">
            <Button variant="primary" size="sm">
              <Plus className="h-3.5 w-3.5" />
              Create Order
            </Button>
          </Link>
        }
      />
      <AdminOrdersTable orders={orders} />
    </div>
  );
}