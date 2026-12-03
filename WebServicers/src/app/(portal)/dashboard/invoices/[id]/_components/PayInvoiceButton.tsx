"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatMoney } from "@/lib/formatters";
import { payInvoice } from "@/app/(portal)/dashboard/_actions";

export interface PayGateway {
  slug: string;
  name: string;
}

export function PayInvoiceButton({
  invoiceId,
  totalCents,
  currency,
  gateways,
  walletCents,
  autoOpen,
}: {
  invoiceId: string;
  totalCents: number;
  currency: string;
  gateways: PayGateway[];
  walletCents: number;
  autoOpen: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(autoOpen);
  const [selected, setSelected] = useState(gateways[0]?.slug ?? "wallet");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handlePay = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await payInvoice(invoiceId, selected);
      if (res.ok) {
        setOpen(false);
        setSubmitting(false);
        router.refresh();
      } else {
        setError(res.error);
        setSubmitting(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed.");
      setSubmitting(false);
    }
  };

  return (
    <>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
        <CreditCard className="h-3.5 w-3.5" />
        Pay Now
      </Button>

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Pay Invoice" maxWidth="560px">
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-[var(--radius-control)] bg-[var(--muted)] px-3.5 py-2.5 border border-[var(--border)]">
            <span className="text-xs text-[var(--muted-foreground)]">Amount Due</span>
            <span className="font-mono text-base font-semibold text-[var(--foreground)]">
              {formatMoney(totalCents, currency)}
            </span>
          </div>

          <div>
            <div className="text-xs font-medium text-[var(--foreground)] mb-2">Select Payment Gateway</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {gateways.map((gw) => {
                const isSelected = selected === gw.slug;
                const isWallet = gw.slug === "wallet";
                return (
                  <button
                    key={gw.slug}
                    type="button"
                    onClick={() => setSelected(gw.slug)}
                    className={`flex flex-col items-start rounded-[var(--radius-control)] border p-3 text-left transition-colors ${
                      isSelected
                        ? "border-[var(--primary)] bg-[var(--accent)]"
                        : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)]"
                    }`}
                  >
                    <span className="text-xs font-semibold text-[var(--foreground)]">{gw.name}</span>
                    <span className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                      {isWallet ? `Available: ${formatMoney(walletCents, "USD")}` : "Secure external checkout"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {error ? (
            <div className="rounded-[var(--radius-control)] bg-[var(--danger-subtle)] px-3 py-2 text-xs text-[var(--destructive)]">
              {error}
            </div>
          ) : null}

          <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--success)]" />
              256-bit encrypted checkout
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handlePay} disabled={submitting}>
                {submitting ? "Processing..." : "Confirm Payment"}
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}