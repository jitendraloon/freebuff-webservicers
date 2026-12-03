"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HeadphonesIcon, Plus, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { formatDate } from "@/lib/formatters";
import type { TicketStatus, TicketPriority } from "@/lib/constants";
import type { TicketListItem } from "@/server/dashboard/data";
import { createTicket } from "@/app/(portal)/dashboard/_actions";
import { StatusBadge } from "../../_components/StatusBadge";

const TICKET_TABS: Array<{ value: "ALL" | TicketStatus; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "OPEN", label: "Open" },
  { value: "AWAITING_REPLY", label: "Awaiting Reply" },
  { value: "RESOLVED", label: "Resolved" },
];

export function SupportDesk({ tickets }: { tickets: TicketListItem[] }) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<"ALL" | TicketStatus>("ALL");
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("MEDIUM");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.ticketNumber.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        (t.department ?? "").toLowerCase().includes(q)
      );
    });
  }, [tickets, statusFilter, query]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!subject.trim() || !body.trim()) {
      setError("Subject and message are required.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await createTicket({ subject: subject.trim(), body: body.trim(), priority });
      if (res.ok) {
        setCreateOpen(false);
        setSubject("");
        setBody("");
        router.push(`/dashboard/support/${res.data.ticketId}`);
      } else {
        setError(res.error);
        setSubmitting(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create ticket.");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support Desk"
        subtitle="Open support tickets, collaborate with delivery specialists, and review ticket threads."
        actions={
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Create Ticket
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Card className="p-4 space-y-3 lg:col-span-1">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--muted-foreground)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tickets..."
            className="pl-8"
          />
        </div>

        <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as "ALL" | TicketStatus)}>
          <TabsList className="w-full flex-wrap">
            {TICKET_TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="text-[11px]">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--muted-foreground)]">No tickets found.</div>
          ) : (
            filtered.map((t) => (
              <Link
                key={t.id}
                href={`/dashboard/support/${t.id}`}
                className="block w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--card)] p-3 no-underline transition-colors hover:bg-[var(--muted)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-[var(--primary-text)]">
                    {t.ticketNumber}
                  </span>
                  <StatusBadge status={t.status} size="sm" />
                </div>
                <div className="mt-1.5 text-xs font-semibold text-[var(--foreground)] line-clamp-2">
                  {t.subject}
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] text-[var(--muted-foreground)]">
                  <span>{t.department ?? "General"}</span>
                  <span>{formatDate(t.updatedAt)}</span>
                </div>
              </Link>
            ))
          )}
        </div>
      </Card>

      <Card className="p-5 lg:col-span-2 flex flex-col items-center justify-center min-h-[520px] text-center">
        <HeadphonesIcon className="h-8 w-8 text-[var(--muted-foreground)] mb-2" />
        <div className="text-sm font-medium text-[var(--foreground)]">Select a ticket to view the conversation</div>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Or create a new support ticket to reach our team.
        </p>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)} className="mt-4">
          <Plus className="h-3.5 w-3.5" />
          Create Ticket
        </Button>
      </Card>

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Support Ticket" maxWidth="540px">
        <form onSubmit={handleCreate} className="space-y-4">
          {error ? (
            <div className="rounded-[var(--radius-control)] bg-[var(--danger-subtle)] px-3 py-2 text-xs text-[var(--destructive)]">
              {error}
            </div>
          ) : null}
          <Input
            label="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary of your request"
            required
          />
          <Select
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TicketPriority)}
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </Select>
          <Textarea
            label="Message"
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Describe your question or issue in detail..."
            required
          />
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border)]">
            <Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Ticket"}
            </Button>
          </div>
        </form>
      </Modal>
      </div>
    </div>
  );
}