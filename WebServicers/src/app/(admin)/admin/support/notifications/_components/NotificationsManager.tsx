"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Loader2, Send } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { formatDate } from "@/lib/formatters";
import { sendNotification } from "@/app/(admin)/admin/_actions";
import type { AdminNotificationRow } from "@/server/admin/data";

export function NotificationsManager({
  sent,
  userCount,
}: {
  sent: AdminNotificationRow[];
  userCount: number;
}) {
  const router = useRouter();
  const [type, setType] = useState("ANNOUNCEMENT");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [href, setHref] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (!title.trim() || !body.trim()) return setError("Title and body are required.");
    setSending(true);
    try {
      const res = await sendNotification({ type, title: title.trim(), body: body.trim(), href: href || undefined });
      if (res.ok) {
        setResult(`Sent to ${res.data.recipients} user(s).`);
        setTitle("");
        setBody("");
        setHref("");
        router.refresh();
      } else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setSending(false);
    }
  };

  const columns: Column<AdminNotificationRow>[] = [
    { key: "title", header: "Title", render: (row) => <span className="text-xs font-medium text-[var(--foreground)]">{row.title}</span> },
    { key: "body", header: "Body", render: (row) => <span className="text-xs text-[var(--muted-foreground)] truncate max-w-[320px] block">{row.body}</span> },
    { key: "type", header: "Type", render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{row.type}</span> },
    { key: "userCount", header: "Recipients", render: (row) => <span className="font-mono text-xs">{row.userCount}</span> },
    { key: "createdAt", header: "Sent", render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{formatDate(row.createdAt)}</span> },
  ];

  return (
    <div className="space-y-5 max-w-4xl">
      {error ? <div className="rounded-[var(--radius-control)] bg-[var(--danger-subtle)] px-3 py-2 text-xs text-[var(--destructive)]">{error}</div> : null}
      {result ? <div className="rounded-[var(--radius-control)] bg-[var(--success-subtle)] px-3 py-2 text-xs text-[var(--success)]">{result}</div> : null}
      <Card className="p-5">
        <form onSubmit={handleSend} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input label="Type" value={type} onChange={(e) => setType(e.target.value.toUpperCase())} placeholder="ANNOUNCEMENT" />
            <Input label="Link (optional)" value={href} onChange={(e) => setHref(e.target.value)} placeholder="/dashboard" />
          </div>
          <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea label="Body" rows={3} value={body} onChange={(e) => setBody(e.target.value)} />
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[var(--muted-foreground)]">
              <Bell className="inline h-3 w-3" /> Broadcasts to {userCount} registered user(s).
            </span>
            <Button type="submit" variant="primary" size="sm" disabled={sending}>
              {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              {sending ? "Sending..." : "Send Broadcast"}
            </Button>
          </div>
        </form>
      </Card>
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">Recently Sent</h3>
        <DataTable columns={columns} data={sent} rowKey={(row) => row.id} emptyMessage="No notifications sent yet." />
      </Card>
    </div>
  );
}