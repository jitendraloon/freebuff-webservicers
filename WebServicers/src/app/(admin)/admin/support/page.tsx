import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listAllTickets } from "@/server/admin/data";
import { SupportInboxTable } from "./_components/SupportInboxTable";

export const dynamic = "force-dynamic";

export default async function AdminSupportPage() {
  await requireAdmin();
  const tickets = await listAllTickets();
  return (
    <div className="space-y-6">
      <PageHeader title="Support Inbox" subtitle="Triage, respond to, and resolve customer support tickets." />
      <SupportInboxTable tickets={tickets} />
    </div>
  );
}