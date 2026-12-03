import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser, listOrderableProducts } from "@/server/dashboard/data";
import { OrderBuilder } from "./_components/OrderBuilder";

export const dynamic = "force-dynamic";

export default async function NewOrderPage() {
  await requireUser();
  const products = await listOrderableProducts();

  return (
    <div className="space-y-6">
      <PageHeader
        title="New Order"
        subtitle="Configure products and packages to create a new service order."
        actions={
          <Link href="/dashboard/orders">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              All Orders
            </Button>
          </Link>
        }
      />
      <OrderBuilder products={products} />
    </div>
  );
}