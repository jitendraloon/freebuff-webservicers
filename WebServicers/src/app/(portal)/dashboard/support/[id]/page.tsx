import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate } from "@/lib/formatters";
import { requireUser, getTicketDetail } from "@/server/dashboard/data";
import { StatusBadge } from "../../_components/StatusBadge";
import { TicketConversation } from "./_components/TicketConversation";

export const dynamic = "force-dynamic";

export default async function PortalTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const ticket = await getTicketDetail(user.id, id);
  if (!ticket) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={ticket.subject}
        subtitle={`${ticket.ticketNumber} · Department: ${ticket.department ?? "General"}`}
        actions={
          <Link href="/dashboard/support">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              All Tickets
            </Button>
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={ticket.status} size="sm" />
        <StatusBadge status={ticket.priority} size="sm" />
        <span className="text-[11px] text-[var(--muted-foreground)]">
          Updated {formatDate(ticket.updatedAt)}
        </span>
      </div>

      <TicketConversation ticket={ticket} />
    </div>
  );
}