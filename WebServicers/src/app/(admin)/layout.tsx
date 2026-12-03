import type { Metadata } from "next";
import { AdminShell } from "@/components/shell/AdminShell";
import { requireAdmin } from "@/server/admin/auth";
import { listNotifications } from "@/server/dashboard/data";

export const metadata: Metadata = {
  title: "WebServicers — Admin Console",
  description: "WebServicers unified admin console: orders, catalog, billing, clients, support and integrations.",
};

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireAdmin();
  const notifications = await listNotifications(user.id, 8);

  return (
    <AdminShell
      user={{ name: user.name, email: user.email }}
      notifications={notifications}
    >
      {children}
    </AdminShell>
  );
}