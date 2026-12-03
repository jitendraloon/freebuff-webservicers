import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listRegisteredUsers } from "@/server/admin/data";
import { RegisteredUsersTable } from "./_components/RegisteredUsersTable";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireAdmin();
  const users = await listRegisteredUsers();
  return (
    <div className="space-y-6">
      <PageHeader title="Registered Users" subtitle="All customer accounts registered on the platform." />
      <RegisteredUsersTable users={users} />
    </div>
  );
}