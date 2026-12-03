import Link from "next/link";
import { Plus, ShoppingBag } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser, listOrders } from "@/server/dashboard/data";
import { StatusBadge } from "../_components/StatusBadge";
import { OrdersTable } from "./_components/OrdersTable";

export const dynamic = "force-dynamic";

export default async function PortalOrdersPage() {
  const user = await requireUser();
  const orders = await listOrders(user.id);

  const inProgressCount = orders.filter((o) => o.status === "IN_PROGRESS").length;
  const completedCount = orders.filter((o) => o.status === "COMPLETED").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        subtitle="Track and manage your service orders and project briefs."
        actions={
          <Link href="/dashboard/orders/new">
            <Button variant="primary" size="sm">
              <Plus className="h-3.5 w-3.5" />
              Order Service
            </Button>
          </Link>
        }
      />

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-[var(--muted-foreground)]">Total Orders</span>
            <div className="mt-1 text-xl font-semibold text-[var(--foreground)]">{orders.length}</div>
          </div>
          <ShoppingBag className="h-5 w-5 text-[var(--primary-text)]" />
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-[var(--muted-foreground)]">In Progress</span>
            <div className="mt-1 text-xl font-semibold text-[var(--foreground)]">{inProgressCount}</div>
          </div>
          <StatusBadge status="IN_PROGRESS" size="sm" />
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-[var(--muted-foreground)]">Completed</span>
            <div className="mt-1 text-xl font-semibold text-[var(--foreground)]">{completedCount}</div>
          </div>
          <StatusBadge status="COMPLETED" size="sm" />
        </Card>
      </div>

      <OrdersTable orders={orders} />
    </div>
  );
}