import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatMoney } from "@/lib/formatters";
import { requireAdmin } from "@/server/admin/auth";
import { getAdminProductDetail } from "@/server/admin/data";
import { StatusBadge } from "../../_components/StatusBadge";
import { ProductStatusControl } from "./_components/ProductStatusControl";

export const dynamic = "force-dynamic";

export default async function AdminProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const product = await getAdminProductDetail(id);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.name}
        subtitle={`${product.type} · ${product.categoryName ?? "Uncategorized"}`}
        actions={
          <Link href="/admin/products">
            <Button variant="outline" size="sm"><ArrowLeft className="h-3.5 w-3.5" />All Products</Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4"><span className="text-[11px] text-[var(--muted-foreground)]">Status</span><div className="mt-2"><StatusBadge status={product.status} /></div></Card>
        <Card className="p-4"><span className="text-[11px] text-[var(--muted-foreground)]">Packages</span><div className="mt-1.5 text-lg font-semibold text-[var(--foreground)]">{product.packages.length}</div></Card>
        <Card className="p-4"><span className="text-[11px] text-[var(--muted-foreground)]">Requirements</span><div className="mt-1.5 text-lg font-semibold text-[var(--foreground)]">{product.requirements.length}</div></Card>
        <Card className="p-4"><span className="text-[11px] text-[var(--muted-foreground)]">Update Status</span><div className="mt-2"><ProductStatusControl productId={product.id} status={product.status} /></div></Card>
      </div>

      {product.shortDescription ? <Card className="p-5 text-sm text-[var(--foreground)]">{product.shortDescription}</Card> : null}

      <Card className="p-5 space-y-3">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">Packages</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {product.packages.map((pkg) => (
            <div key={pkg.id} className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--foreground)]">{pkg.name}</span>
                {pkg.isPopular ? <span className="rounded-full bg-[var(--primary)] px-2 py-0.5 text-[10px] font-medium text-[var(--primary-foreground)]">Popular</span> : null}
              </div>
              <div className="mt-1.5 font-mono text-base font-semibold text-[var(--foreground)]">{formatMoney(pkg.priceCents, "USD")}</div>
              <div className="text-[11px] text-[var(--muted-foreground)]">
                {pkg.tier} · {pkg.billingCycle}{pkg.setupFeeCents > 0 ? ` · +${formatMoney(pkg.setupFeeCents, "USD")} setup` : ""}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Requirements</h3>
          {product.requirements.length === 0 ? <p className="text-xs text-[var(--muted-foreground)]">No requirements defined.</p> : (
            <div className="space-y-2">
              {product.requirements.map((r) => (
                <div key={r.id} className="flex items-center justify-between text-xs">
                  <span className="text-[var(--foreground)]">{r.label}{r.required ? <span className="text-[var(--destructive)]"> *</span> : null}</span>
                  <span className="text-[var(--muted-foreground)] capitalize">{r.fieldType.toLowerCase()}</span>
                </div>
              ))}
            </div>
          )}
          <Link href="/admin/products/requirements"><Button variant="ghost" size="xs">Manage requirements →</Button></Link>
        </Card>

        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Add-ons</h3>
          {product.addons.length === 0 ? <p className="text-xs text-[var(--muted-foreground)]">No add-ons defined.</p> : (
            <div className="space-y-2">
              {product.addons.map((a) => (
                <div key={a.id} className="flex items-center justify-between text-xs">
                  <span className="text-[var(--foreground)]">{a.name}</span>
                  <span className="font-mono font-medium">{formatMoney(a.priceCents, "USD")}</span>
                </div>
              ))}
            </div>
          )}
          <Link href="/admin/products/addons"><Button variant="ghost" size="xs">Manage add-ons →</Button></Link>
        </Card>
      </div>
    </div>
  );
}