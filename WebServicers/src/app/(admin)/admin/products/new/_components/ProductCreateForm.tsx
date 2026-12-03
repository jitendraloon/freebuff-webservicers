"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { createProduct } from "@/app/(admin)/admin/_actions";

interface CategoryOption {
  id: string;
  name: string;
}

interface PackageDraft {
  name: string;
  tier: "STANDARD" | "GROWTH" | "ENTERPRISE";
  price: string;
  setupFee: string;
  billingCycle: "MONTHLY" | "QUARTERLY" | "ANNUALLY" | "ONCE";
  isPopular: boolean;
}

const emptyPackage = (): PackageDraft => ({ name: "", tier: "STANDARD", price: "0", setupFee: "0", billingCycle: "MONTHLY", isPopular: false });

export function ProductCreateForm({ categories }: { categories: CategoryOption[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [type, setType] = useState<"SERVICE" | "DIGITAL">("SERVICE");
  const [status, setStatus] = useState<"ACTIVE" | "DRAFT" | "ARCHIVED">("DRAFT");
  const [categoryId, setCategoryId] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [packages, setPackages] = useState<PackageDraft[]>([emptyPackage()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updatePackage = (idx: number, patch: Partial<PackageDraft>) =>
    setPackages((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !slug.trim()) return setError("Name and slug are required.");
    if (packages.length === 0) return setError("Add at least one package.");
    setSaving(true);
    try {
      const res = await createProduct({
        name: name.trim(),
        slug: slug.trim(),
        type,
        status,
        categoryId: categoryId || undefined,
        shortDescription: shortDescription || undefined,
        description: description || undefined,
        packages: packages.map((p) => ({
          name: p.name.trim(),
          tier: p.tier,
          priceCents: Math.round(Number.parseFloat(p.price || "0") * 100),
          setupFeeCents: Math.round(Number.parseFloat(p.setupFee || "0") * 100),
          billingCycle: p.billingCycle,
          isPopular: p.isPopular,
        })),
      });
      if (res.ok) router.push(`/admin/products/${res.data.id}`);
      else {
        setError(res.error);
        setSaving(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create product.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-3xl">
      {error ? <div className="rounded-[var(--radius-control)] bg-[var(--danger-subtle)] px-3 py-2 text-xs text-[var(--destructive)]">{error}</div> : null}

      <Card className="p-5 space-y-3.5">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">Product Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <Input label="Name" value={name} onChange={(e) => { setName(e.target.value); if (!slug) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-")); }} required />
          <Input label="Slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
          <Select label="Type" value={type} onChange={(e) => setType(e.target.value as "SERVICE" | "DIGITAL")}>
            <option value="SERVICE">Service</option>
            <option value="DIGITAL">Digital</option>
          </Select>
          <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value as "ACTIVE" | "DRAFT" | "ARCHIVED")}>
            <option value="DRAFT">Draft</option>
            <option value="ACTIVE">Active</option>
            <option value="ARCHIVED">Archived</option>
          </Select>
          <Select label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Uncategorized</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </div>
        <Input label="Short Description" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
        <Textarea label="Description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Card>

      <Card className="p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Packages</h3>
          <Button type="button" variant="outline" size="xs" onClick={() => setPackages((prev) => [...prev, emptyPackage()])}>
            <Plus className="h-3.5 w-3.5" />Add Package
          </Button>
        </div>
        {packages.map((pkg, idx) => (
          <div key={idx} className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--foreground)]">Package {idx + 1}</span>
              {packages.length > 1 ? (
                <Button type="button" variant="ghost" size="xs" onClick={() => setPackages((prev) => prev.filter((_, i) => i !== idx))}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              ) : null}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Input label="Name" value={pkg.name} onChange={(e) => updatePackage(idx, { name: e.target.value })} />
              <Select label="Tier" value={pkg.tier} onChange={(e) => updatePackage(idx, { tier: e.target.value as PackageDraft["tier"] })}>
                <option value="STANDARD">Standard</option>
                <option value="GROWTH">Growth</option>
                <option value="ENTERPRISE">Enterprise</option>
              </Select>
              <Select label="Billing Cycle" value={pkg.billingCycle} onChange={(e) => updatePackage(idx, { billingCycle: e.target.value as PackageDraft["billingCycle"] })}>
                <option value="MONTHLY">Monthly</option>
                <option value="QUARTERLY">Quarterly</option>
                <option value="ANNUALLY">Annually</option>
                <option value="ONCE">One-time</option>
              </Select>
              <Input label="Price (USD)" type="number" min={0} step="0.01" value={pkg.price} onChange={(e) => updatePackage(idx, { price: e.target.value })} />
              <Input label="Setup Fee (USD)" type="number" min={0} step="0.01" value={pkg.setupFee} onChange={(e) => updatePackage(idx, { setupFee: e.target.value })} />
              <label className="flex items-end gap-2 pb-2 cursor-pointer">
                <input type="checkbox" checked={pkg.isPopular} onChange={(e) => updatePackage(idx, { isPopular: e.target.checked })} className="h-4 w-4 accent-[var(--primary)]" />
                <span className="text-xs text-[var(--foreground)]">Mark as popular</span>
              </label>
            </div>
          </div>
        ))}
      </Card>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="sm" disabled={saving}>
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          {saving ? "Creating..." : "Create Product"}
        </Button>
      </div>
    </form>
  );
}