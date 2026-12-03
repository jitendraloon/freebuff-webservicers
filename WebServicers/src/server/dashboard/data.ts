import type { Prisma } from "@prisma/client";
import { db } from "@/server/db";
import { getSessionFromCookies } from "@/server/auth/session";
import { toJsonSafe } from "@/server/api-helpers";
import type { SessionUserRecord } from "@/server/auth/rbac";
import type { OrderStatus, InvoiceStatus, TicketStatus } from "@/lib/constants";

/** Resolve the current user or throw (layout redirects unauthenticated users). */
export async function requireUser(): Promise<SessionUserRecord> {
  const session = await getSessionFromCookies<SessionUserRecord>();
  if (!session) throw new Error("UNAUTHENTICATED");
  return session.user;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  href: string | null;
  read: boolean;
  createdAt: string;
}

export async function listNotifications(userId: string, limit = 8): Promise<NotificationItem[]> {
  const rows = await db.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    href: n.href,
    read: n.read,
    createdAt: n.createdAt.toISOString(),
  }));
}

/** Compute wallet balance in cents for a currency. */
export async function getBalanceCents(userId: string, currency = "USD"): Promise<number> {
  const movements = await db.balanceMovement.findMany({
    where: { userId, currency },
    select: { type: true, amountCents: true },
  });
  return movements.reduce((acc, m) => (m.type === "CREDIT" ? acc + Number(m.amountCents) : acc - Number(m.amountCents)), 0);
}

export interface OverviewOrderRow {
  id: string;
  reference: string;
  status: OrderStatus;
  totalCents: number;
  currency: string;
  itemCount: number;
  productName: string;
  createdAt: string;
}

export interface OverviewInvoiceRow {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  totalCents: number;
  currency: string;
  dueAt: string | null;
}

export interface OverviewTicketRow {
  id: string;
  ticketNumber: string;
  subject: string;
  status: TicketStatus;
  priority: string;
  updatedAt: string;
}

export interface OverviewMovementRow {
  id: string;
  type: "CREDIT" | "DEBIT";
  amountCents: number;
  currency: string;
  description: string | null;
  createdAt: string;
}

export interface ActivityRow {
  id: string;
  action: string;
  targetType: string | null;
  createdAt: string;
}

export interface OverviewData {
  balanceCents: number;
  currency: string;
  totalOrdersCount: number;
  openOrdersCount: number;
  activeServicesCount: number;
  orders: OverviewOrderRow[];
  openTicketsCount: number;
  tickets: OverviewTicketRow[];
  outstandingInvoicesCount: number;
  outstandingInvoicesTotalCents: number;
  invoices: OverviewInvoiceRow[];
  movements: OverviewMovementRow[];
  activity: ActivityRow[];
}

export async function getOverview(userId: string, currency = "USD"): Promise<OverviewData> {
  const [balanceCents, orders, tickets, invoices, movements, activity] = await Promise.all([
    getBalanceCents(userId, currency),
    db.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { items: { include: { product: { select: { name: true } } } } },
    }),
    db.ticket.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    db.invoice.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    db.balanceMovement.findMany({
      where: { userId, currency },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    db.auditLog.findMany({
      where: { actorId: userId, actorType: "USER" },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  const openTicketsCount = await db.ticket.count({
    where: { userId, status: { in: ["OPEN", "AWAITING_REPLY", "IN_PROGRESS"] } },
  });

  const [totalOrdersCount, openOrdersCount, activeServicesCount] = await Promise.all([
    db.order.count({ where: { userId } }),
    db.order.count({ where: { userId, status: { in: ["PENDING", "IN_PROGRESS"] } } }),
    db.order.count({ where: { userId, status: { in: ["IN_PROGRESS", "COMPLETED"] } } }),
  ]);

  const outstanding = await db.invoice.findMany({
    where: { userId, status: { in: ["UNPAID", "OVERDUE"] } },
    select: { totalCents: true },
  });

  return toJsonSafe({
    balanceCents,
    currency,
    totalOrdersCount,
    openOrdersCount,
    activeServicesCount,
    orders: orders.map((o) => ({
      id: o.id,
      reference: o.reference,
      status: o.status,
      totalCents: Number(o.totalCents),
      currency: o.currency,
      itemCount: o.items.length,
      productName: o.items[0]?.product?.name ?? "—",
      createdAt: o.createdAt.toISOString(),
    })),
    openTicketsCount,
    tickets: tickets.map((t) => ({
      id: t.id,
      ticketNumber: t.ticketNumber,
      subject: t.subject,
      status: t.status,
      priority: t.priority,
      updatedAt: t.updatedAt.toISOString(),
    })),
    outstandingInvoicesCount: outstanding.length,
    outstandingInvoicesTotalCents: outstanding.reduce((a, i) => a + Number(i.totalCents), 0),
    invoices: invoices.map((i) => ({
      id: i.id,
      invoiceNumber: i.invoiceNumber,
      status: i.status,
      totalCents: Number(i.totalCents),
      currency: i.currency,
      dueAt: i.dueAt?.toISOString() ?? null,
    })),
    movements: movements.map((m) => ({
      id: m.id,
      type: m.type,
      amountCents: Number(m.amountCents),
      currency: m.currency,
      description: m.description,
      createdAt: m.createdAt.toISOString(),
    })),
    activity: activity.map((a) => ({
      id: a.id.toString(),
      action: a.action,
      targetType: a.targetType,
      createdAt: a.createdAt.toISOString(),
    })),
  }) as OverviewData;
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export interface OrderListItem {
  id: string;
  reference: string;
  status: OrderStatus;
  totalCents: number;
  currency: string;
  productName: string;
  packageName: string | null;
  quantity: number;
  createdAt: string;
}

export async function listOrders(userId: string): Promise<OrderListItem[]> {
  const orders = await db.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { items: { include: { product: { select: { name: true } }, package: { select: { name: true } } } } },
  });
  return toJsonSafe(
    orders.map((o) => {
      const item = o.items[0];
      return {
        id: o.id,
        reference: o.reference,
        status: o.status,
        totalCents: Number(o.totalCents),
        currency: o.currency,
        productName: item?.product?.name ?? "—",
        packageName: item?.package?.name ?? null,
        quantity: item?.quantity ?? 1,
        createdAt: o.createdAt.toISOString(),
      };
    }),
  ) as OrderListItem[];
}

export interface OrderRequirementView {
  key: string;
  label: string;
  fieldType: string;
  required: boolean;
  value: string;
}

export interface OrderDetail {
  id: string;
  reference: string;
  status: OrderStatus;
  totalCents: number;
  currency: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  items: Array<{ id: string; productName: string; packageName: string | null; quantity: number; unitPriceCents: number }>;
  invoices: Array<{ id: string; invoiceNumber: string; status: InvoiceStatus; totalCents: number }>;
  requirements: OrderRequirementView[];
  brief: Record<string, unknown> | null;
}

export async function getOrderDetail(userId: string, id: string): Promise<OrderDetail | null> {
  const order = await db.order.findFirst({
    where: { id, userId },
    include: {
      items: { include: { product: { include: { requirements: { orderBy: { sortOrder: "asc" } } } }, package: true } },
      invoices: true,
    },
  });
  if (!order) return null;

  const brief = (order.briefJson ?? null) as Record<string, unknown> | null;
  const requirements: OrderRequirementView[] = [];
  for (const item of order.items) {
    for (const req of item.product.requirements) {
      const value = brief?.[req.id] ?? brief?.[req.label] ?? "";
      requirements.push({
        key: req.id,
        label: req.label,
        fieldType: req.fieldType,
        required: req.required,
        value: typeof value === "string" ? value : "",
      });
    }
  }

  return toJsonSafe({
    id: order.id,
    reference: order.reference,
    status: order.status,
    totalCents: Number(order.totalCents),
    currency: order.currency,
    notes: order.notes,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: order.items.map((i) => ({
      id: i.id,
      productName: i.product.name,
      packageName: i.package?.name ?? null,
      quantity: i.quantity,
      unitPriceCents: Number(i.unitPriceCents),
    })),
    invoices: order.invoices.map((inv) => ({
      id: inv.id,
      invoiceNumber: inv.invoiceNumber,
      status: inv.status,
      totalCents: Number(inv.totalCents),
    })),
    requirements,
    brief,
  }) as OrderDetail;
}

// ---------------------------------------------------------------------------
// Tickets
// ---------------------------------------------------------------------------

export interface TicketListItem {
  id: string;
  ticketNumber: string;
  subject: string;
  status: TicketStatus;
  priority: string;
  department: string | null;
  updatedAt: string;
  createdAt: string;
}

export async function listTickets(userId: string): Promise<TicketListItem[]> {
  const tickets = await db.ticket.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: { department: { select: { name: true } } },
  });
  return toJsonSafe(
    tickets.map((t) => ({
      id: t.id,
      ticketNumber: t.ticketNumber,
      subject: t.subject,
      status: t.status,
      priority: t.priority,
      department: t.department?.name ?? null,
      updatedAt: t.updatedAt.toISOString(),
      createdAt: t.createdAt.toISOString(),
    })),
  ) as TicketListItem[];
}

export interface TicketMessageView {
  id: string;
  senderType: string;
  senderName: string | null;
  body: string;
  createdAt: string;
}

export interface TicketDetail extends TicketListItem {
  body: string;
  messages: TicketMessageView[];
}

export async function getTicketDetail(userId: string, id: string): Promise<TicketDetail | null> {
  const ticket = await db.ticket.findFirst({
    where: { id, userId },
    include: {
      department: { select: { name: true } },
      messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { name: true } } } },
    },
  });
  if (!ticket) return null;
  return toJsonSafe({
    id: ticket.id,
    ticketNumber: ticket.ticketNumber,
    subject: ticket.subject,
    status: ticket.status,
    priority: ticket.priority,
    department: ticket.department?.name ?? null,
    updatedAt: ticket.updatedAt.toISOString(),
    createdAt: ticket.createdAt.toISOString(),
    body: ticket.body,
    messages: ticket.messages.map((m) => ({
      id: m.id,
      senderType: m.senderType,
      senderName: m.sender?.name ?? null,
      body: m.body,
      createdAt: m.createdAt.toISOString(),
    })),
  }) as TicketDetail;
}

// ---------------------------------------------------------------------------
// Balance / movements
// ---------------------------------------------------------------------------

export interface MovementView {
  id: string;
  type: "CREDIT" | "DEBIT";
  amountCents: number;
  currency: string;
  reference: string | null;
  description: string | null;
  createdAt: string;
}

export async function listMovements(userId: string, currency = "USD", limit = 100): Promise<MovementView[]> {
  const rows = await db.balanceMovement.findMany({
    where: { userId, currency },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return toJsonSafe(
    rows.map((m) => ({
      id: m.id,
      type: m.type,
      amountCents: Number(m.amountCents),
      currency: m.currency,
      reference: m.reference,
      description: m.description,
      createdAt: m.createdAt.toISOString(),
    })),
  ) as MovementView[];
}

// ---------------------------------------------------------------------------
// Invoices
// ---------------------------------------------------------------------------

export interface InvoiceListItem {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  totalCents: number;
  currency: string;
  dueAt: string | null;
  paidAt: string | null;
  createdAt: string;
}

export async function listInvoices(userId: string): Promise<InvoiceListItem[]> {
  const rows = await db.invoice.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
  return toJsonSafe(
    rows.map((i) => ({
      id: i.id,
      invoiceNumber: i.invoiceNumber,
      status: i.status,
      totalCents: Number(i.totalCents),
      currency: i.currency,
      dueAt: i.dueAt?.toISOString() ?? null,
      paidAt: i.paidAt?.toISOString() ?? null,
      createdAt: i.createdAt.toISOString(),
    })),
  ) as InvoiceListItem[];
}

export interface InvoiceDetail extends InvoiceListItem {
  subtotalCents: number;
  taxCents: number;
  discountCents: number;
  items: Array<{ id: string; description: string; amountCents: number; quantity: number }>;
  orderReference: string | null;
  payments: Array<{ id: string; gateway: string; status: string; amountCents: number; createdAt: string }>;
}

export async function getInvoiceDetail(userId: string, id: string): Promise<InvoiceDetail | null> {
  const invoice = await db.invoice.findFirst({
    where: { id, userId },
    include: {
      items: true,
      order: { select: { reference: true } },
      paymentEvents: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!invoice) return null;
  return toJsonSafe({
    id: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    status: invoice.status,
    totalCents: Number(invoice.totalCents),
    currency: invoice.currency,
    dueAt: invoice.dueAt?.toISOString() ?? null,
    paidAt: invoice.paidAt?.toISOString() ?? null,
    createdAt: invoice.createdAt.toISOString(),
    subtotalCents: Number(invoice.subtotalCents),
    taxCents: Number(invoice.taxCents),
    discountCents: Number(invoice.discountCents),
    items: invoice.items.map((i) => ({ id: i.id, description: i.description, amountCents: Number(i.amountCents), quantity: i.quantity })),
    orderReference: invoice.order?.reference ?? null,
    payments: invoice.paymentEvents.map((p) => ({
      id: p.id,
      gateway: p.gatewaySlug,
      status: p.status,
      amountCents: Number(p.amountCents),
      createdAt: p.createdAt.toISOString(),
    })),
  }) as InvoiceDetail;
}

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

export interface ProfileData {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  createdAt: string;
  linkedProviders: Array<{ provider: string; createdAt: string }>;
  sessions: Array<{ id: string; ip: string | null; userAgent: string | null; createdAt: string; expiresAt: string; current: boolean }>;
}

export async function getProfileData(userId: string, currentTokenHash?: string): Promise<ProfileData> {
  const [user, oauth, sessions] = await Promise.all([
    db.user.findUnique({ where: { id: userId } }),
    db.oAuthAccount.findMany({ where: { userId }, select: { provider: true, createdAt: true } }),
    db.session.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
  ]);
  if (!user) throw new Error("USER_NOT_FOUND");
  return toJsonSafe({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    emailVerified: Boolean(user.emailVerifiedAt),
    twoFactorEnabled: user.twoFactorEnabled,
    createdAt: user.createdAt.toISOString(),
    linkedProviders: oauth.map((o) => ({ provider: o.provider, createdAt: o.createdAt.toISOString() })),
    sessions: sessions.map((s) => ({
      id: s.id,
      ip: s.ipAddress,
      userAgent: s.userAgent,
      createdAt: s.createdAt.toISOString(),
      expiresAt: s.expiresAt.toISOString(),
      current: currentTokenHash ? s.tokenHash === currentTokenHash : false,
    })),
  }) as ProfileData;
}

export type { Prisma };

// ---------------------------------------------------------------------------
// Orderable catalog (for the "new order" flow)
// ---------------------------------------------------------------------------

export interface OrderablePackage {
  id: string;
  name: string;
  tier: string;
  priceCents: number;
  setupFeeCents: number;
  billingCycle: string;
  features: string[] | null;
  isPopular: boolean;
}

export interface OrderableProduct {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  imageUrl: string | null;
  packages: OrderablePackage[];
}

export async function listOrderableProducts(): Promise<OrderableProduct[]> {
  const products = await db.product.findMany({
    where: { status: "ACTIVE" },
    orderBy: { sortOrder: "asc" },
    include: {
      packages: { orderBy: { sortOrder: "asc" } },
    },
  });
  return toJsonSafe(
    products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      shortDescription: p.shortDescription,
      imageUrl: p.imageUrl,
      packages: p.packages.map((pkg) => ({
        id: pkg.id,
        name: pkg.name,
        tier: pkg.tier,
        priceCents: Number(pkg.priceCents),
        setupFeeCents: Number(pkg.setupFeeCents),
        billingCycle: pkg.billingCycle,
        features: (pkg.features as string[] | null) ?? null,
        isPopular: pkg.isPopular,
      })),
    })),
  ) as OrderableProduct[];
}
// ---------------------------------------------------------------------------
// Payment gateways (enabled only)
// ---------------------------------------------------------------------------

export interface GatewayOption {
  slug: string;
  name: string;
}

export async function listEnabledGateways(): Promise<GatewayOption[]> {
  const rows = await db.paymentGateway
    .findMany({ where: { enabled: true }, orderBy: { sortOrder: "asc" } })
    .catch(() => []);
  if (rows.length === 0) return [{ slug: "wallet", name: "Account Wallet" }];
  return rows.map((g) => ({ slug: g.slug, name: g.name }));
}
