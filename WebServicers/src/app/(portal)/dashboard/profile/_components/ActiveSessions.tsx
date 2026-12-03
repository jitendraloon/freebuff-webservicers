"use client";

import React, { useState } from "react";
import { Globe, LogOut, Monitor } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/formatters";
import { revokeSession } from "@/app/(portal)/dashboard/_actions";

export interface SessionRow {
  id: string;
  ip: string | null;
  userAgent: string | null;
  createdAt: string;
  expiresAt: string;
  current: boolean;
}

export function ActiveSessions({ sessions }: { sessions: SessionRow[] }) {
  const [rows, setRows] = useState(sessions);
  const [busy, setBusy] = useState<string | null>(null);

  const handleRevoke = async (id: string) => {
    setBusy(id);
    try {
      const res = await revokeSession(id);
      if (res.ok) setRows((prev) => prev.filter((s) => s.id !== id));
    } finally {
      setBusy(null);
    }
  };

  const revokeAllOthers = async () => {
    const others = rows.filter((s) => !s.current);
    setBusy("all");
    try {
      await Promise.all(others.map((s) => revokeSession(s.id)));
      setRows((prev) => prev.filter((s) => s.current));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-[var(--primary-text)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Active Sessions</h3>
        </div>
        <Button variant="outline" size="sm" onClick={revokeAllOthers} disabled={busy === "all" || rows.every((s) => s.current)}>
          Revoke All Others
        </Button>
      </div>
      <div className="space-y-2">
        {rows.length === 0 ? (
          <p className="text-xs text-[var(--muted-foreground)]">No active sessions.</p>
        ) : (
          rows.map((s) => (
            <div
              key={s.id}
              className={`flex items-center justify-between p-3 rounded-[var(--radius-control)] border ${
                s.current
                  ? "bg-[var(--accent)]/20 border-[var(--primary)]/30"
                  : "bg-[var(--muted)]/40 border-[var(--border)]"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Monitor className="h-5 w-5 text-[var(--primary-text)] shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-[var(--foreground)] truncate">
                      {s.userAgent ?? "Unknown device"}
                    </p>
                    {s.current ? <Badge tone="success" variant="sm">Current</Badge> : null}
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {s.ip ?? "Unknown IP"} · Since {formatDate(s.createdAt)}
                  </p>
                </div>
              </div>
              {!s.current ? (
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => handleRevoke(s.id)}
                  disabled={busy === s.id}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Revoke
                </Button>
              ) : null}
            </div>
          ))
        )}
      </div>
    </Card>
  );
}