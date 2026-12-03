import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listCoupons } from "@/server/admin/data";
import { CouponsManager } from "./_components/CouponsManager";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  await requireAdmin();
  const coupons = await listCoupons();
  return (
    <div className="space-y-6">
      <PageHeader title="Coupons & Promotions" subtitle="Create and manage discount codes for your customers." />
      <CouponsManager coupons={coupons} />
    </div>
  );
}