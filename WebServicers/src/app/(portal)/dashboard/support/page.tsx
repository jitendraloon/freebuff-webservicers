import { requireUser, listTickets } from "@/server/dashboard/data";
import { SupportDesk } from "./_components/SupportDesk";

export const dynamic = "force-dynamic";

export default async function PortalSupportPage() {
  const user = await requireUser();
  const tickets = await listTickets(user.id);
  return <SupportDesk tickets={tickets} />;
}