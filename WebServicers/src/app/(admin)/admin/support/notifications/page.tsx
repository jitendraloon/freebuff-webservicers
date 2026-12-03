import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { countUsers, listSentNotifications } from "@/server/admin/data";
import { NotificationsManager } from "./_components/NotificationsManager";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  await requireAdmin();
  const [sent, userCount] = await Promise.all([listSentNotifications(), countUsers()]);
  return (
    <div className="space-y-6">
      <PageHeader title="Notifications" subtitle="Broadcast announcements to your registered users." />
      <NotificationsManager sent={sent} userCount={userCount} />
    </div>
  );
}