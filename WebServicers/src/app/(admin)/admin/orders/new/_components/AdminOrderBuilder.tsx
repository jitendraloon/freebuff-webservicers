"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, ShoppingBag } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { formatMoney } from "@/lib/formatters";
import { adminCreateOrder } from "@/app/(admin)/admin/_actions";
import type { OrderableProduct } from "@/server/dashboard/data";

export interface UserOption {
  id: string;
  name: string;
  email: string;
}

export function AdminOrderBuilder({ products, users }: { products: OrderableProduct[]; users: UserOption[] }) {
  const router = useRouter();
  const [userId, setUserId] = useState(users[0]?.id ?? "");
  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const p of products) {
      const pkg = p.packages.find((x) => x.isPopular) ?? p.packages[0];
      if (pkg) init[p.id] = pkg.id;
    }
    return init;
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totals = useMemo(() => {
    let cents = 0;
    for (const p of products) {
      const pkg = p.packages.find((x) => x.id === selected[p.id]);
      if (pkg) cents += pkg.priceCents + pkg.setupFeeCents;
    }
    return cents;
  }, [products, selected]);

  const selectedCount = Object.values(selected).filter(Boolean).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!userId) return setError("Select a customer.");
    if (selectedCount === 0) return setError("Select at least one package.");
    setSubmitting(true);
    try {
      const items = products.filter((p) => selected[p.id]).map((p) => ({ productId: p.id, packageId: selected[p.id], quantity: 1 }));
      const res = await adminCreateOrder({ userId, items, currency: "USD" });
      if (res.ok) router.push(`/admin/orders/${res.data.orderId}`);
      else {
        setError(res.error);
        setSubmitting(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create order.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Card className="p-5 max-w-md">
        <Select label="Customer" value={userId} onChange={(e) => setUserId(e.target.value)}>
          {users.length === 0 ? <option value="">No users available</option> : users.map((u) => (
            <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
          ))}
        </Select>
      </Card>

      {error ? (
        <div className="rounded-[var(--radius-control)] bg-[var(--danger-subtle)] px-3 py-2 text-xs text-[var(--destructive)]">{error}</div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {products.length === 0 ? (
            <Card className="p-6 text-sm text-[var(--muted-foreground)]">No active products. Create products first.</Card>
          ) : (
            products.map((p) => (
              <Card key={p.id} className="p-5 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">{p.name}</h3>
                  {p.shortDescription ? <p className="text-xs text-[var(--muted-foreground)]">{p.shortDescription}</p> : null}
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {p.packages.map((pkg) => {
                    const isSelected = selected[p.id] === pkg.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelected((prev) => ({ ...prev, [p.id]: pkg.id }))}
                        className={`rounded-[var(--radius-control)] border p-3 text-left transition-colors ${
                          isSelected ? "border-[var(--primary)] bg-[var(--accent)]" : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--foreground)]">{pkg.name}</span>
                          {pkg.isPopular ? <span className="rounded-full bg-[var(--primary)] px-2 py-0.5 text-[10px] font-medium text-[var(--primary-foreground)]">Popular</span> : null}
                        </div>
                        <div className="mt-1.5 font-mono text-sm font-semibold text-[var(--foreground)]">
                          {formatMoney(pkg.priceCents, "USD")}
                          <span className="text-[11px] font-normal text-[var(--muted-foreground)]"> / {pkg.billingCycle.toLowerCase()}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </Card>
            ))
          )}
        </div>

        <div className="space-y-4">
          <Card className="p-5 space-y-3 lg:sticky lg:top-2">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Order Summary</h3>
            <div className="space-y-2">
              {products.filter((p) => selected[p.id]).map((p) => {
                const pkg = p.packages.find((x) => x.id === selected[p.id])!;
                return (
                  <div key={p.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--foreground)] truncate">{p.name} · {pkg.name}</span>
                    <span className="font-mono font-medium shrink-0">{formatMoney(pkg.priceCents + pkg.setupFeeCents, "USD")}</span>
                  </div>
                );
              })}
              {selectedCount === 0 ? <p className="text-xs text-[var(--muted-foreground)]">No packages selected.</p> : null}
            </div>
            <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 text-sm font-semibold text-[var(--foreground)]">
              <span>Total</span>
              <span className="font-mono">{formatMoney(totals, "USD")}</span>
            </div>
            <Button type="submit" variant="primary" size="sm" disabled={submitting} className="w-full">
              {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
              {submitting ? "Creating..." : "Create Order"}
            </Button>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              <ShoppingBag className="inline h-3 w-3" /> An invoice is generated automatically.
            </p>
          </Card>
        </div>
      </div>
    </form>
  );
}