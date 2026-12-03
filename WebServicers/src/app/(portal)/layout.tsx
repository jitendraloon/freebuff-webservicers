import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/shell/DashboardShell";
import { requireUser, listNotifications, getBalanceCents } from "@/server/dashboard/data";
import { formatMoney } from "@/lib/formatters";

export default async function PortalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  let user;
  try {
    user = await requireUser();
  } catch {
    redirect("/login");
  }

  const [notifications, balanceCents] = await Promise.all([
    listNotifications(user.id, 8),
    getBalanceCents(user.id, "USD"),
  ]);

  return (
    <DashboardShell
      user={{ name: user.name, email: user.email, role: user.role }}
      notifications={notifications}
      balance={formatMoney(balanceCents, "USD")}
    >
      {children}
    </DashboardShell>
  );
}