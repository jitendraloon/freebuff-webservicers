import React from "react";
import { Badge, type BadgeTone } from "@/components/ui/Badge";

const STATUS_TONE_MAP: Record<string, BadgeTone> = {
  PENDING: "warning",
  IN_PROGRESS: "primary",
  COMPLETED: "success",
  PARTIAL: "lilac",
  CANCELLED: "neutral",
  REFUNDED: "danger",
  DRAFT: "neutral",
  UNPAID: "warning",
  PAID: "success",
  OVERDUE: "danger",
  OPEN: "primary",
  AWAITING_REPLY: "lilac",
  RESOLVED: "success",
  CLOSED: "neutral",
  LOW: "neutral",
  MEDIUM: "primary",
  HIGH: "warning",
  URGENT: "danger",
  CREDIT: "success",
  DEBIT: "warning",
  ACTIVE: "success",
  ARCHIVED: "neutral",
  NEW: "primary",
  CONTACTED: "lilac",
  QUALIFIED: "primary",
  CONVERTED: "success",
  LOST: "danger",
};

export function StatusBadge({ status, size = "default" }: { status: string; size?: "default" | "sm" }) {
  const tone = STATUS_TONE_MAP[status] ?? "neutral";
  const label = status.replace(/_/g, " ");
  return <Badge tone={tone} variant={size}>{label}</Badge>;
}