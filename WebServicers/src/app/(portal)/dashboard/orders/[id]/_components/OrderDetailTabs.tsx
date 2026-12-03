"use client";

import React, { useState } from "react";
import { FileCheck, Layers } from "lucide-react";
import { RequirementsForm } from "./RequirementsForm";
import type { OrderDetail } from "@/server/dashboard/data";

export function OrderDetailTabs({
  order,
  overview,
}: {
  order: OrderDetail;
  overview: React.ReactNode;
}) {
  const [activeTab, setActiveTab] = useState<"overview" | "requirements">("overview");

  return (
    <>
      <div className="border-b border-[var(--border)] flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === "overview"
              ? "border-[var(--primary)] text-[var(--primary-text)] font-semibold"
              : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          Overview
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("requirements")}
          className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === "requirements"
              ? "border-[var(--primary)] text-[var(--primary-text)] font-semibold"
              : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          }`}
        >
          <FileCheck className="h-3.5 w-3.5" />
          Project Requirements
          <span className="rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--primary-text)]">
            {order.requirements.length}
          </span>
        </button>
      </div>

      {activeTab === "overview" ? <div className="pt-5">{overview}</div> : null}

      {activeTab === "requirements" ? (
        <div className="pt-5">
          <RequirementsForm orderId={order.id} requirements={order.requirements} />
        </div>
      ) : null}
    </>
  );
}