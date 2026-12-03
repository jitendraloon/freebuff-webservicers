import { db } from "@/server/db";
import { toJsonSafe } from "@/server/api-helpers";
import type { OrderStatus, InvoiceStatus, TicketStatus } from "@/lib/constants";

// ---------------------------------------------------------------------------
// Overview
// ---------------------------------------------------------------------------

export interface AdminOverview {
  orders: { total: number; pending: number; inProgress: number; completed: number };
  revenue: { paidCents: number; outstandingCents: number; outstandingCount: number };
  tickets: { total: number; open: number };
  clients: { users: number; leads: number };
  catalog: { products: number; activeProducts: number };
  recentOrders: Array<{ id: string; reference: string; status: OrderStatus; totalCents: number; currency: string; customer: string; createdAt: string }>;
  recentTickets: Array<{ id: string; ticketNumber: string; subject: string; status: TicketStatus; customer: string; updatedAt: string }>;
  recentInvoices: Array<{ id: string; invoiceNumber: string; status: InvoiceStatus; totalCents: number; currency: string; customer: string; createdAt: string }>;
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const [
    totalOrders,
    pendingOrders,
    inProgressOrders,
    completedOrders,
    paidInvoices,
    outstandingInvoices,
    totalTickets,
    openTickets,
    usersCount,
    leadsCount,
    productsCount,
    activeProductsCount,
    recentOrders,
    recentTickets,
    recentInvoices,
  ] = await Promise.all([
    db.order.count(),
    db.order.count({ where: { status: "PENDING" } }),
    db.order.count({ where: { status: "IN_PROGRESS" } }),
    db.order.count({ where: { status: "COMPLETED" } }),
    db.invoice.findMany({ where: { status: "PAID" }, select: { totalCents: true } }),
    db.invoice.findMany({ where: { status: { in: ["UNPAID", "OVERDUE"] } }, select: { totalCents: true } }),
    db.ticket.count(),
    db.ticket.count({ where: { status: { in: ["OPEN", "AWAITING_REPLY", "IN_PROGRESS"] } } }),
    db.user.count({ where: { role: "USER" } }),
    db.lead.count(),
    db.product.count(),
    db.product.count({ where: { status: "ACTIVE" } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { user: { select: { name: true } } } }),
    db.ticket.findMany({ orderBy: { updatedAt: "desc" }, take: 6, include: { user: { select: { name: true } } } }),
    db.invoice.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { user: { select: { name: true } } } }),
  ]);

  return toJsonSafe({
    orders: { total: totalOrders, pending: pendingOrders, inProgress: inProgressOrders, completed: completedOrders },
    revenue: {
      paidCents: paidInvoices.reduce((a, i) => a + Number(i.totalCents), 0),
      outstandingCents: outstandingInvoices.reduce((a, i) => a + Number(i.totalCents), 0),
      outstandingCount: outstandingInvoices.length,
    },
    tickets: { total: totalTickets, open: openTickets },
    clients: { users: usersCount, leads: leadsCount },
    catalog: { products: productsCount, activeProducts: activeProductsCount },
    recentOrders: recentOrders.map((o) => ({
      id: o.id,
      reference: o.reference,
      status: o.status,
      totalCents: Number(o.totalCents),
      currency: o.currency,
      customer: o.user?.name ?? "—",
      createdAt: o.createdAt.toISOString(),
    })),
    recentTickets: recentTickets.map((t) => ({
      id: t.id,
      ticketNumber: t.ticketNumber,
      subject: t.subject,
      status: t.status,
      customer: t.user?.name ?? "—",
      updatedAt: t.updatedAt.toISOString(),
    })),
    recentInvoices: recentInvoices.map((i) => ({
      id: i.id,
      invoiceNumber: i.invoiceNumber,
      status: i.status,
      totalCents: Number(i.totalCents),
      currency: i.currency,
      customer: i.user?.name ?? "—",
      createdAt: i.createdAt.toISOString(),
    })),
  }) as AdminOverview;
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export interface AdminOrderRow {
  id: string;
  reference: string;
  status: OrderStatus;
  totalCents: number;
  currency: string;
  customerName: string;
  customerEmail: string;
  productName: string;
  createdAt: string;
}

export async function listAllOrders(status?: OrderStatus): Promise<AdminOrderRow[]> {
  const rows = await db.order.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      items: { include: { product: { select: { name: true } } } },
    },
  });
  return toJsonSafe(
    rows.map((o) => ({
      id: o.id,
      reference: o.reference,
      status: o.status,
      totalCents: Number(o.totalCents),
      currency: o.currency,
      customerName: o.user?.name ?? "—",
      customerEmail: o.user?.email ?? "—",
      productName: o.items[0]?.product?.name ?? "—",
      createdAt: o.createdAt.toISOString(),
    })),
  ) as AdminOrderRow[];
}

export interface AdminOrderDetail {
  id: string;
  reference: string;
  status: OrderStatus;
  totalCents: number;
  currency: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  customer: { id: string; name: string; email: string };
  items: Array<{ id: string; productName: string; packageName: string | null; quantity: number; unitPriceCents: number }>;
  invoices: Array<{ id: string; invoiceNumber: string; status: InvoiceStatus; totalCents: number }>;
  services: Array<{ id: string; status: string; cycle: string; nextDueAt: string | null }>;
}

export async function getAdminOrderDetail(id: string): Promise<AdminOrderDetail | null> {
  const order = await db.order.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: { include: { product: { select: { name: true } }, package: { select: { name: true } } } },
      invoices: true,
      clientServices: true,
    },
  });
  if (!order) return null;
  return toJsonSafe({
    id: order.id,
    reference: order.reference,
    status: order.status,
    totalCents: Number(order.totalCents),
    currency: order.currency,
    notes: order.notes,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    customer: { id: order.user.id, name: order.user.name, email: order.user.email },
    items: order.items.map((i) => ({
      id: i.id,
      productName: i.product.name,
      packageName: i.package?.name ?? null,
      quantity: i.quantity,
      unitPriceCents: Number(i.unitPriceCents),
    })),
    invoices: order.invoices.map((inv) => ({ id: inv.id, invoiceNumber: inv.invoiceNumber, status: inv.status, totalCents: Number(inv.totalCents) })),
    services: order.clientServices.map((s) => ({ id: s.id, status: s.status, cycle: s.cycle, nextDueAt: s.nextDueAt?.toISOString() ?? null })),
  }) as AdminOrderDetail;
}

// ---------------------------------------------------------------------------
// Catalog: products, categories, requirements, addons
// ---------------------------------------------------------------------------

export interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  status: string;
  type: string;
  categoryName: string | null;
  packageCount: number;
  priceFromCents: number | null;
  createdAt: string;
}

export async function listAllProducts(): Promise<AdminProductRow[]> {
  const rows = await db.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { category: { select: { name: true } }, packages: { orderBy: { sortOrder: "asc" } } },
  });
  return toJsonSafe(
    rows.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      status: p.status,
      type: p.type,
      categoryName: p.category?.name ?? null,
      packageCount: p.packages.length,
      priceFromCents: p.packages.length ? Number(p.packages[0].priceCents) : null,
      createdAt: p.createdAt.toISOString(),
    })),
  ) as AdminProductRow[];
}

export interface AdminProductDetail {
  id: string;
  name: string;
  slug: string;
  type: string;
  status: string;
  description: string | null;
  shortDescription: string | null;
  categoryId: string | null;
  categoryName: string | null;
  packages: Array<{ id: string; name: string; tier: string; priceCents: number; setupFeeCents: number; billingCycle: string; isPopular: boolean }>;
  requirements: Array<{ id: string; label: string; fieldType: string; required: boolean; sortOrder: number }>;
  addons: Array<{ id: string; name: string; priceCents: number; description: string | null }>;
}

export async function getAdminProductDetail(id: string): Promise<AdminProductDetail | null> {
  const p = await db.product.findUnique({
    where: { id },
    include: {
      category: { select: { name: true } },
      packages: { orderBy: { sortOrder: "asc" } },
      requirements: { orderBy: { sortOrder: "asc" } },
      addons: true,
    },
  });
  if (!p) return null;
  return toJsonSafe({
    id: p.id,
    name: p.name,
    slug: p.slug,
    type: p.type,
    status: p.status,
    description: p.description,
    shortDescription: p.shortDescription,
    categoryId: p.categoryId,
    categoryName: p.category?.name ?? null,
    packages: p.packages.map((pkg) => ({
      id: pkg.id,
      name: pkg.name,
      tier: pkg.tier,
      priceCents: Number(pkg.priceCents),
      setupFeeCents: Number(pkg.setupFeeCents),
      billingCycle: pkg.billingCycle,
      isPopular: pkg.isPopular,
    })),
    requirements: p.requirements.map((r) => ({ id: r.id, label: r.label, fieldType: r.fieldType, required: r.required, sortOrder: r.sortOrder })),
    addons: p.addons.map((a) => ({ id: a.id, name: a.name, priceCents: Number(a.priceCents), description: a.description })),
  }) as AdminProductDetail;
}

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  visible: boolean;
  productCount: number;
}

export async function listCategories(): Promise<CategoryRow[]> {
  const rows = await db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  return toJsonSafe(
    rows.map((c) => ({ id: c.id, name: c.name, slug: c.slug, parentId: c.parentId, visible: c.visible, productCount: c._count.products })),
  ) as CategoryRow[];
}

export interface RequirementRow {
  id: string;
  productId: string;
  productName: string;
  label: string;
  fieldType: string;
  required: boolean;
  sortOrder: number;
}

export async function listAllRequirements(): Promise<RequirementRow[]> {
  const rows = await db.productRequirement.findMany({ orderBy: { sortOrder: "asc" }, include: { product: { select: { name: true } } } });
  return toJsonSafe(
    rows.map((r) => ({ id: r.id, productId: r.productId, productName: r.product.name, label: r.label, fieldType: r.fieldType, required: r.required, sortOrder: r.sortOrder })),
  ) as RequirementRow[];
}

export interface AddonRow {
  id: string;
  productId: string;
  productName: string;
  name: string;
  priceCents: number;
  description: string | null;
}

export async function listAllAddons(): Promise<AddonRow[]> {
  const rows = await db.productAddon.findMany({ orderBy: { createdAt: "desc" }, include: { product: { select: { name: true } } } });
  return toJsonSafe(
    rows.map((a) => ({ id: a.id, productId: a.productId, productName: a.product.name, name: a.name, priceCents: Number(a.priceCents), description: a.description })),
  ) as AddonRow[];
}

export async function listProductsLite(): Promise<Array<{ id: string; name: string }>> {
  const rows = await db.product.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return rows;
}

// ---------------------------------------------------------------------------
// Billing: invoices, coupons
// ---------------------------------------------------------------------------

export interface AdminInvoiceRow {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  totalCents: number;
  currency: string;
  customerName: string;
  customerEmail: string;
  createdAt: string;
}

export async function listAllInvoices(status?: InvoiceStatus): Promise<AdminInvoiceRow[]> {
  const rows = await db.invoice.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, email: true } } },
  });
  return toJsonSafe(
    rows.map((i) => ({
      id: i.id,
      invoiceNumber: i.invoiceNumber,
      status: i.status,
      totalCents: Number(i.totalCents),
      currency: i.currency,
      customerName: i.user?.name ?? "—",
      customerEmail: i.user?.email ?? "—",
      createdAt: i.createdAt.toISOString(),
    })),
  ) as AdminInvoiceRow[];
}

export interface AdminInvoiceDetail {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  subtotalCents: number;
  taxCents: number;
  discountCents: number;
  totalCents: number;
  currency: string;
  dueAt: string | null;
  paidAt: string | null;
  createdAt: string;
  customer: { name: string; email: string };
  items: Array<{ id: string; description: string; amountCents: number; quantity: number }>;
  payments: Array<{ id: string; gateway: string; status: string; amountCents: number; createdAt: string }>;
}

export async function getAdminInvoiceDetail(id: string): Promise<AdminInvoiceDetail | null> {
  const inv = await db.invoice.findUnique({
    where: { id },
    include: { user: { select: { name: true, email: true } }, items: true, paymentEvents: { orderBy: { createdAt: "desc" } } },
  });
  if (!inv) return null;
  return toJsonSafe({
    id: inv.id,
    invoiceNumber: inv.invoiceNumber,
    status: inv.status,
    subtotalCents: Number(inv.subtotalCents),
    taxCents: Number(inv.taxCents),
    discountCents: Number(inv.discountCents),
    totalCents: Number(inv.totalCents),
    currency: inv.currency,
    dueAt: inv.dueAt?.toISOString() ?? null,
    paidAt: inv.paidAt?.toISOString() ?? null,
    createdAt: inv.createdAt.toISOString(),
    customer: { name: inv.user.name, email: inv.user.email },
    items: inv.items.map((i) => ({ id: i.id, description: i.description, amountCents: Number(i.amountCents), quantity: i.quantity })),
    payments: inv.paymentEvents.map((p) => ({ id: p.id, gateway: p.gatewaySlug, status: p.status, amountCents: Number(p.amountCents), createdAt: p.createdAt.toISOString() })),
  }) as AdminInvoiceDetail;
}

export interface CouponRow {
  id: string;
  code: string;
  type: string;
  value: number;
  maxUses: number | null;
  usedCount: number;
  minOrderCents: number;
  expiresAt: string | null;
  enabled: boolean;
}

export async function listCoupons(): Promise<CouponRow[]> {
  const rows = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return toJsonSafe(
    rows.map((c) => ({
      id: c.id,
      code: c.code,
      type: c.type,
      value: c.value,
      maxUses: c.maxUses,
      usedCount: c.usedCount,
      minOrderCents: Number(c.minOrderCents),
      expiresAt: c.expiresAt?.toISOString() ?? null,
      enabled: c.enabled,
    })),
  ) as CouponRow[];
}

// ---------------------------------------------------------------------------
// Clients: leads, registered users
// ---------------------------------------------------------------------------

export interface LeadRow {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  source: string | null;
  status: string;
  createdAt: string;
}

export async function listLeads(): Promise<LeadRow[]> {
  const rows = await db.lead.findMany({ orderBy: { createdAt: "desc" } });
  return toJsonSafe(
    rows.map((l) => ({ id: l.id, name: l.name, email: l.email, phone: l.phone, company: l.company, source: l.source, status: l.status, createdAt: l.createdAt.toISOString() })),
  ) as LeadRow[];
}

export interface RegisteredUserRow {
  id: string;
  name: string;
  email: string;
  status: string;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  orderCount: number;
  createdAt: string;
  lastLoginAt: string | null;
}

export async function listRegisteredUsers(): Promise<RegisteredUserRow[]> {
  const rows = await db.user.findMany({
    where: { role: "USER" },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } } },
  });
  return toJsonSafe(
    rows.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      status: u.status,
      emailVerified: Boolean(u.emailVerifiedAt),
      twoFactorEnabled: u.twoFactorEnabled,
      orderCount: u._count.orders,
      createdAt: u.createdAt.toISOString(),
      lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
    })),
  ) as RegisteredUserRow[];
}

// ---------------------------------------------------------------------------
// Support: tickets, replies, custom fields/statuses, KB, notifications
// ---------------------------------------------------------------------------

export interface AdminTicketRow {
  id: string;
  ticketNumber: string;
  subject: string;
  status: TicketStatus;
  priority: string;
  department: string | null;
  customerName: string;
  customerEmail: string;
  assigneeName: string | null;
  updatedAt: string;
}

export async function listAllTickets(status?: TicketStatus): Promise<AdminTicketRow[]> {
  const rows = await db.ticket.findMany({
    where: status ? { status } : undefined,
    orderBy: { updatedAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      department: { select: { name: true } },
      assignee: { select: { name: true } },
    },
  });
  return toJsonSafe(
    rows.map((t) => ({
      id: t.id,
      ticketNumber: t.ticketNumber,
      subject: t.subject,
      status: t.status,
      priority: t.priority,
      department: t.department?.name ?? null,
      customerName: t.user?.name ?? "—",
      customerEmail: t.user?.email ?? "—",
      assigneeName: t.assignee?.name ?? null,
      updatedAt: t.updatedAt.toISOString(),
    })),
  ) as AdminTicketRow[];
}

export interface AdminTicketDetail {
  id: string;
  ticketNumber: string;
  subject: string;
  body: string;
  status: TicketStatus;
  priority: string;
  department: string | null;
  createdAt: string;
  updatedAt: string;
  customer: { id: string; name: string; email: string };
  assignedTo: string | null;
  assigneeName: string | null;
  messages: Array<{ id: string; senderType: string; senderName: string | null; body: string; createdAt: string }>;
}

export async function getAdminTicketDetail(id: string): Promise<AdminTicketDetail | null> {
  const t = await db.ticket.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      department: { select: { name: true } },
      assignee: { select: { name: true } },
      messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { name: true } } } },
    },
  });
  if (!t) return null;
  return toJsonSafe({
    id: t.id,
    ticketNumber: t.ticketNumber,
    subject: t.subject,
    body: t.body,
    status: t.status,
    priority: t.priority,
    department: t.department?.name ?? null,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
    customer: { id: t.user.id, name: t.user.name, email: t.user.email },
    assignedTo: t.assignedTo,
    assigneeName: t.assignee?.name ?? null,
    messages: t.messages.map((m) => ({ id: m.id, senderType: m.senderType, senderName: m.sender?.name ?? null, body: m.body, createdAt: m.createdAt.toISOString() })),
  }) as AdminTicketDetail;
}

export interface PredefinedReplyRow {
  id: string;
  name: string;
  body: string;
  department: string | null;
}

export async function listPredefinedReplies(): Promise<PredefinedReplyRow[]> {
  const rows = await db.predefinedReply.findMany({ orderBy: { createdAt: "desc" }, include: { department: { select: { name: true } } } });
  return toJsonSafe(rows.map((r) => ({ id: r.id, name: r.name, body: r.body, department: r.department?.name ?? null }))) as PredefinedReplyRow[];
}

export interface CustomField {
  id: string;
  label: string;
  fieldType: string;
  required: boolean;
  department: string | null;
}

export interface CustomStatus {
  id: string;
  label: string;
  color: string;
}

/** Custom fields/statuses are stored as JSON settings (DB-backed, no mock). */
export async function getCustomFields(): Promise<CustomField[]> {
  const setting = await db.setting.findUnique({ where: { key: "support.customFields" } }).catch(() => null);
  return (setting?.value as CustomField[] | undefined) ?? [];
}

export async function getCustomStatuses(): Promise<CustomStatus[]> {
  const setting = await db.setting.findUnique({ where: { key: "support.customStatuses" } }).catch(() => null);
  return (setting?.value as CustomStatus[] | undefined) ?? [];
}

export interface KbRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  published: boolean;
  updatedAt: string;
}

export async function listKnowledgeBase(): Promise<KbRow[]> {
  const rows = await db.knowledgeBase.findMany({ orderBy: { updatedAt: "desc" } });
  return toJsonSafe(
    rows.map((k) => ({ id: k.id, title: k.title, slug: k.slug, category: k.category, published: k.published, updatedAt: k.updatedAt.toISOString() })),
  ) as KbRow[];
}

export interface AdminNotificationRow {
  id: string;
  type: string;
  title: string;
  body: string;
  userCount: number;
  createdAt: string;
}

export async function listSentNotifications(): Promise<AdminNotificationRow[]> {
  // Group notifications by (type,title,body) is complex; return recent ones with a synthetic count of 1.
  const rows = await db.notification.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  const grouped = new Map<string, AdminNotificationRow>();
  for (const n of rows) {
    const key = `${n.type}|${n.title}|${n.body}`;
    const existing = grouped.get(key);
    if (existing) {
      existing.userCount += 1;
    } else {
      grouped.set(key, { id: n.id, type: n.type, title: n.title, body: n.body, userCount: 1, createdAt: n.createdAt.toISOString() });
    }
  }
  return Array.from(grouped.values());
}

export async function countUsers(): Promise<number> {
  return db.user.count();
}
// ---------------------------------------------------------------------------
// User picker (for admin create-order)
// ---------------------------------------------------------------------------

export async function listUsersLite(): Promise<Array<{ id: string; name: string; email: string }>> {
  const rows = await db.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, email: true } });
  return rows;
}

// ---------------------------------------------------------------------------
// Staff picker (for ticket assignment)
// ---------------------------------------------------------------------------

export async function listStaffLite(): Promise<Array<{ id: string; name: string; email: string }>> {
  const rows = await db.user.findMany({
    where: { role: { in: ["ADMIN", "STAFF"] } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
  return rows;
}

// ---------------------------------------------------------------------------
// Integrations (vault-backed, masked)
// ---------------------------------------------------------------------------

export interface AdminIntegrationRow {
  id: string;
  category: string;
  provider: string;
  enabled: boolean;
  hasConfig: boolean;
  config: Record<string, unknown> | null;
}

export async function listIntegrationsForAdmin(): Promise<AdminIntegrationRow[]> {
  const { listIntegrationsMasked } = await import("@/server/integrations/vault");
  const rows = await listIntegrationsMasked();
  return rows as AdminIntegrationRow[];
}
