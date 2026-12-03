import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listPredefinedReplies } from "@/server/admin/data";
import { PredefinedRepliesManager } from "./_components/PredefinedRepliesManager";

export const dynamic = "force-dynamic";

export default async function AdminPredefinedRepliesPage() {
  await requireAdmin();
  const replies = await listPredefinedReplies();
  return (
    <div className="space-y-6">
      <PageHeader title="Predefined Responses" subtitle="Reusable replies your support team can send quickly." />
      <PredefinedRepliesManager replies={replies} />
    </div>
  );
}