import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, User } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate } from "@/lib/formatters";
import { requireAdmin } from "@/server/admin/auth";
import { getAdminTicketDetail, listStaffLite } from "@/server/admin/data";
import { StatusBadge } from "../../_components/StatusBadge";
import { TicketControls } from "./_components/TicketControls";

export const dynamic = "force-dynamic";

export default async function AdminTicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [ticket, staff] = await Promise.all([getAdminTicketDetail(id), listStaffLite()]);
  if (!ticket) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${ticket.ticketNumber} · ${ticket.subject}`}
        subtitle={`Opened ${formatDate(ticket.createdAt)}`}
        actions={
          <Link href="/admin/support">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              All Tickets
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4"><span className="text-[11px] text-[var(--muted-foreground)]">Status</span><div className="mt-2"><StatusBadge status={ticket.status} /></div></Card>
        <Card className="p-4"><span className="text-[11px] text-[var(--muted-foreground)]">Priority</span><div className="mt-2"><StatusBadge status={ticket.priority} /></div></Card>
        <Card className="p-4"><span className="text-[11px] text-[var(--muted-foreground)]">Department</span><div className="mt-1.5 text-xs font-medium text-[var(--foreground)]">{ticket.department ?? "—"}</div></Card>
        <Card className="p-4"><span className="text-[11px] text-[var(--muted-foreground)]">Assignee</span><div className="mt-1.5 text-xs font-medium text-[var(--foreground)]">{ticket.assigneeName ?? "Unassigned"}</div></Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-5 space-y-3">
            <div className="flex items-center gap-2.5 border-b border-[var(--border)] pb-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-[11px] font-semibold text-[var(--primary-foreground)]">
                <User className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--foreground)]">{ticket.customer.name}</div>
                <div className="text-[11px] text-[var(--muted-foreground)]">{ticket.customer.email}</div>
              </div>
            </div>
            <p className="text-xs text-[var(--foreground)] whitespace-pre-wrap">{ticket.body}</p>
          </Card>

          {ticket.messages.length > 0 ? (
            <Card className="p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Conversation</h3>
              <div className="space-y-3">
                {ticket.messages.map((m) => {
                  const isAdmin = m.senderType === "ADMIN" || m.senderType === "STAFF";
                  return (
                    <div key={m.id} className={`rounded-[var(--radius-control)] border p-3 ${isAdmin ? "border-[var(--primary)]/40 bg-[var(--accent)]" : "border-[var(--border)] bg-[var(--muted)]/50"}`}>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-semibold text-[var(--foreground)]">{m.senderName ?? (isAdmin ? "Staff" : ticket.customer.name)}</span>
                        <span className="text-[10px] text-[var(--muted-foreground)]">{formatDate(m.createdAt)}</span>
                      </div>
                      <p className="text-xs text-[var(--foreground)] whitespace-pre-wrap">{m.body}</p>
                    </div>
                  );
                })}
              </div>
            </Card>
          ) : null}
        </div>

        <div>
          <TicketControls ticketId={ticket.id} status={ticket.status} assignedTo={ticket.assignedTo} staff={staff} />
        </div>
      </div>
    </div>
  );
}