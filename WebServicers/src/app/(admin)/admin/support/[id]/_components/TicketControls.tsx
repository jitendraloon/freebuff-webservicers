"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select, Textarea } from "@/components/ui/Input";
import {
  adminAssignTicket,
  adminReplyToTicket,
  adminUpdateTicketStatus,
} from "@/app/(admin)/admin/_actions";
import type { TicketStatus } from "@/lib/constants";

const STATUSES: TicketStatus[] = ["OPEN", "AWAITING_REPLY", "IN_PROGRESS", "RESOLVED", "CLOSED"];

interface StaffOption {
  id: string;
  name: string;
  email: string;
}

export function TicketControls({
  ticketId,
  status,
  assignedTo,
  staff,
}: {
  ticketId: string;
  status: TicketStatus;
  assignedTo: string | null;
  staff: StaffOption[];
}) {
  const router = useRouter();
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [statusValue, setStatusValue] = useState<TicketStatus>(status);
  const [assignee, setAssignee] = useState(assignedTo ?? "");
  const [savingMeta, setSavingMeta] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (reply.trim().length < 2) return setError("Message is too short.");
    setSending(true);
    try {
      const res = await adminReplyToTicket(ticketId, reply);
      if (res.ok) {
        setReply("");
        router.refresh();
      } else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSending(false);
    }
  };

  const handleStatus = async () => {
    setSavingMeta(true);
    setError(null);
    try {
      const res = await adminUpdateTicketStatus(ticketId, statusValue);
      if (!res.ok) setError(res.error);
      else router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSavingMeta(false);
    }
  };

  const handleAssign = async () => {
    setSavingMeta(true);
    setError(null);
    try {
      const res = await adminAssignTicket(ticketId, assignee);
      if (!res.ok) setError(res.error);
      else router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSavingMeta(false);
    }
  };

  return (
    <div className="space-y-5">
      <Card className="p-5 space-y-3">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">Reply to Customer</h3>
        <form onSubmit={handleReply} className="space-y-3">
          <Textarea rows={4} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Type your reply..." />
          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm" disabled={sending}>
              {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              {sending ? "Sending..." : "Send Reply"}
            </Button>
          </div>
        </form>
      </Card>

      <Card className="p-5 space-y-4">
        <div className="space-y-2">
          <Select label="Status" value={statusValue} onChange={(e) => setStatusValue(e.target.value as TicketStatus)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
          </Select>
          <Button variant="outline" size="sm" onClick={handleStatus} disabled={savingMeta || statusValue === status} className="w-full">
            {savingMeta ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            Update Status
          </Button>
        </div>
        <div className="space-y-2 border-t border-[var(--border)] pt-3">
          <Select label="Assignee" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
            <option value="">Unassigned</option>
            {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
          <Button variant="outline" size="sm" onClick={handleAssign} disabled={savingMeta || assignee === (assignedTo ?? "")} className="w-full">
            {savingMeta ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            Assign
          </Button>
        </div>
        {error ? <div className="text-[11px] text-[var(--destructive)]">{error}</div> : null}
      </Card>
    </div>
  );
}