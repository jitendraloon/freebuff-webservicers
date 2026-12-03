"use client";

import React, { useState } from "react";
import { Send } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { formatDate } from "@/lib/formatters";
import { replyToTicket } from "@/app/(portal)/dashboard/_actions";
import type { TicketDetail } from "@/server/dashboard/data";

export function TicketConversation({ ticket }: { ticket: TicketDetail }) {
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!reply.trim()) return;
    setSending(true);
    try {
      const res = await replyToTicket(ticket.id, reply.trim());
      if (res.ok) {
        setReply("");
        window.location.reload();
      } else {
        setError(res.error);
        setSending(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reply.");
      setSending(false);
    }
  };

  const isClosed = ticket.status === "RESOLVED" || ticket.status === "CLOSED";

  return (
    <Card className="p-5 flex flex-col justify-between min-h-[520px]">
      <div>
        <div className="my-4 space-y-3 max-h-[420px] overflow-y-auto pr-1">
          {ticket.messages.map((msg) => {
            const isUser = msg.senderType === "USER";
            return (
              <div
                key={msg.id}
                className={`rounded-[var(--radius-control)] border p-3.5 ${
                  isUser
                    ? "border-[var(--border)] bg-[var(--muted)]/50 ml-4"
                    : "border-[var(--insight-border)] bg-[var(--insight-surface)]/70 mr-4"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-[var(--foreground)]">
                    {isUser ? "You" : msg.senderName ?? "Support"}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--muted-foreground)]">
                    {formatDate(msg.createdAt, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-xs text-[var(--foreground)] leading-relaxed whitespace-pre-wrap">
                  {msg.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {isClosed ? (
        <div className="border-t border-[var(--border)] pt-4 text-xs text-[var(--muted-foreground)]">
          This ticket is {ticket.status.toLowerCase()}. Reply below to reopen it.
        </div>
      ) : null}

      <form onSubmit={handleReply} className="border-t border-[var(--border)] pt-4 space-y-2.5">
        {error ? (
          <div className="rounded-[var(--radius-control)] bg-[var(--danger-subtle)] px-3 py-2 text-xs text-[var(--destructive)]">
            {error}
          </div>
        ) : null}
        <Textarea
          label="Reply to Ticket"
          rows={3}
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Write your reply..."
        />
        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="sm" disabled={!reply.trim() || sending}>
            <Send className="h-3.5 w-3.5" />
            {sending ? "Sending..." : "Send Reply"}
          </Button>
        </div>
      </form>
    </Card>
  );
}