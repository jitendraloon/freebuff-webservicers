import { db } from "@/server/db";
import { toJsonSafe } from "@/server/api-helpers";
import { getSessionFromCookies } from "@/server/auth/session";
import type { SessionUserRecord } from "@/server/auth/rbac";

// ---------------------------------------------------------------------------
// Auth (for the auth-aware navbar)
// ---------------------------------------------------------------------------

export interface MarketingUser {
  name: string;
  email: string;
  role: string;
}

/** Resolve the current user for the public marketing shell (or null). */
export async function getMarketingUser(): Promise<MarketingUser | null> {
  const session = await getSessionFromCookies<SessionUserRecord>();
  if (!session) return null;
  return { name: session.user.name, email: session.user.email, role: session.user.role };
}

// ---------------------------------------------------------------------------
// Services (DB-driven from Product + ProductPackage)
// ---------------------------------------------------------------------------

export interface ServicePackageView {
  id: string;
  name: string;
  tier: string;
  priceCents: number;
  setupFeeCents: number;
  billingCycle: string;
  features: string[] | null;
  isPopular: boolean;
}

export interface ServiceCardView {
  id: string;
  name: string;
  slug: string;
  type: string;
  shortDescription: string | null;
  imageUrl: string | null;
  featured: boolean;
  categoryName: string | null;
  categorySlug: string | null;
  priceFromCents: number | null;
  billingCycle: string | null;
  packages: ServicePackageView[];
}

export interface ServiceDetailView extends ServiceCardView {
  description: string | null;
  requirements: Array<{ id: string; label: string; fieldType: string; required: boolean }>;
  addons: Array<{ id: string; name: string; priceCents: number; description: string | null }>;
}

function mapPackage(pkg: {
  id: string;
  name: string;
  tier: string;
  priceCents: bigint;
  setupFeeCents: bigint;
  billingCycle: string;
  features: unknown;
  isPopular: boolean;
}): ServicePackageView {
  return {
    id: pkg.id,
    name: pkg.name,
    tier: pkg.tier,
    priceCents: Number(pkg.priceCents),
    setupFeeCents: Number(pkg.setupFeeCents),
    billingCycle: pkg.billingCycle,
    features: (pkg.features as string[] | null) ?? null,
    isPopular: pkg.isPopular,
  };
}

/** All active service products (for the services listing). */
export async function listServiceProducts(): Promise<ServiceCardView[]> {
  const products = await db.product.findMany({
    where: { status: "ACTIVE", type: "SERVICE" },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
    include: {
      category: { select: { name: true, slug: true } },
      packages: { orderBy: { sortOrder: "asc" } },
    },
  });
  return toJsonSafe(
    products.map((p) => {
      const pkgs = p.packages.map(mapPackage);
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        type: p.type,
        shortDescription: p.shortDescription,
        imageUrl: p.imageUrl,
        featured: p.featured,
        categoryName: p.category?.name ?? null,
        categorySlug: p.category?.slug ?? null,
        priceFromCents: pkgs.length ? Math.min(...pkgs.map((x) => x.priceCents)) : null,
        billingCycle: pkgs[0]?.billingCycle ?? null,
        packages: pkgs,
      };
    }),
  ) as ServiceCardView[];
}

/** Featured active products for the homepage. */
export async function listFeaturedServices(limit = 6): Promise<ServiceCardView[]> {
  const all = await listServiceProducts();
  const featured = all.filter((p) => p.featured);
  return (featured.length ? featured : all).slice(0, limit);
}

/** Single service detail by slug. */
export async function getServiceBySlug(slug: string): Promise<ServiceDetailView | null> {
  const p = await db.product.findUnique({
    where: { slug },
    include: {
      category: { select: { name: true, slug: true } },
      packages: { orderBy: { sortOrder: "asc" } },
      requirements: { orderBy: { sortOrder: "asc" } },
      addons: true,
    },
  });
  if (!p || p.status !== "ACTIVE") return null;
  const pkgs = p.packages.map(mapPackage);
  return toJsonSafe({
    id: p.id,
    name: p.name,
    slug: p.slug,
    type: p.type,
    shortDescription: p.shortDescription,
    imageUrl: p.imageUrl,
    featured: p.featured,
    categoryName: p.category?.name ?? null,
    categorySlug: p.category?.slug ?? null,
    description: p.description,
    priceFromCents: pkgs.length ? Math.min(...pkgs.map((x) => x.priceCents)) : null,
    billingCycle: pkgs[0]?.billingCycle ?? null,
    packages: pkgs,
    requirements: p.requirements.map((r) => ({ id: r.id, label: r.label, fieldType: r.fieldType, required: r.required })),
    addons: p.addons.map((a) => ({ id: a.id, name: a.name, priceCents: Number(a.priceCents), description: a.description })),
  }) as ServiceDetailView;
}

/** Distinct service categories (for filters). */
export async function listServiceCategories(): Promise<string[]> {
  const rows = await db.product.findMany({
    where: { status: "ACTIVE", type: "SERVICE" },
    select: { category: { select: { name: true } } },
  });
  const names = new Set<string>();
  for (const r of rows) if (r.category?.name) names.add(r.category.name);
  return Array.from(names).sort();
}

// ---------------------------------------------------------------------------
// Blog (DB-driven from BlogPost)
// ---------------------------------------------------------------------------

export interface BlogCardView {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  featuredImage: string | null;
  publishedAt: string | null;
  authorName: string | null;
}

export interface BlogDetailView extends BlogCardView {
  bodyHtml: string;
  createdAt: string;
}

export async function listPublishedPosts(): Promise<BlogCardView[]> {
  const rows = await db.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    include: { author: { select: { name: true } } },
  });
  return toJsonSafe(
    rows.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      category: p.category,
      featuredImage: p.featuredImage,
      publishedAt: p.publishedAt?.toISOString() ?? null,
      authorName: p.author?.name ?? null,
    })),
  ) as BlogCardView[];
}

export async function getPostBySlug(slug: string): Promise<BlogDetailView | null> {
  const p = await db.blogPost.findUnique({
    where: { slug },
    include: { author: { select: { name: true } } },
  });
  if (!p || !p.published) return null;
  return toJsonSafe({
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    category: p.category,
    featuredImage: p.featuredImage,
    publishedAt: p.publishedAt?.toISOString() ?? null,
    authorName: p.author?.name ?? null,
    bodyHtml: p.bodyHtml,
    createdAt: p.createdAt.toISOString(),
  }) as BlogDetailView;
}

export async function listBlogCategories(): Promise<string[]> {
  const rows = await db.blogPost.findMany({
    where: { published: true },
    select: { category: true },
  });
  const names = new Set<string>();
  for (const r of rows) if (r.category) names.add(r.category);
  return Array.from(names).sort();
}

// ---------------------------------------------------------------------------
// Knowledge Base (DB-driven from KnowledgeBase, published only)
// ---------------------------------------------------------------------------

export interface KbArticleView {
  id: string;
  slug: string;
  title: string;
  category: string;
}

export interface KbDetailView extends KbArticleView {
  bodyHtml: string;
  updatedAt: string;
}

export interface KbCategoryGroup {
  category: string;
  articles: KbArticleView[];
}

export async function listPublishedKbGrouped(): Promise<KbCategoryGroup[]> {
  const rows = await db.knowledgeBase.findMany({
    where: { published: true },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
    select: { id: true, slug: true, title: true, category: true },
  });
  const map = new Map<string, KbArticleView[]>();
  for (const r of rows) {
    const list = map.get(r.category) ?? [];
    list.push({ id: r.id, slug: r.slug, title: r.title, category: r.category });
    map.set(r.category, list);
  }
  return Array.from(map.entries()).map(([category, articles]) => ({ category, articles }));
}

export async function getKbArticleBySlug(slug: string): Promise<KbDetailView | null> {
  const k = await db.knowledgeBase.findUnique({ where: { slug } });
  if (!k || !k.published) return null;
  return toJsonSafe({
    id: k.id,
    slug: k.slug,
    title: k.title,
    category: k.category,
    bodyHtml: k.bodyHtml,
    updatedAt: k.updatedAt.toISOString(),
  }) as KbDetailView;
}

// ---------------------------------------------------------------------------
// Platform stats (DB-driven, for the homepage)
// ---------------------------------------------------------------------------

export interface PlatformStats {
  serviceCount: number;
  categoryCount: number;
  publishedPosts: number;
  publishedArticles: number;
}

export async function getPlatformStats(): Promise<PlatformStats> {
  const [serviceCount, categories, publishedPosts, publishedArticles] = await Promise.all([
    db.product.count({ where: { status: "ACTIVE", type: "SERVICE" } }),
    db.category.count({ where: { visible: true } }),
    db.blogPost.count({ where: { published: true } }),
    db.knowledgeBase.count({ where: { published: true } }),
  ]);
  return { serviceCount, categoryCount: categories, publishedPosts, publishedArticles };
}