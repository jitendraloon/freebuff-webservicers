"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { db } from "@/server/db";
import { requireAdminApi } from "@/server/admin/auth";
import { writeAuditLog } from "@/server/api-helpers";
import { saveIntegrationConfig, getIntegrationConfig } from "@/server/integrations/vault";

type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

function fail(error: unknown): ActionResult<never> {
  const message = error instanceof Error ? error.message : "Something went wrong.";
  return { ok: false, error: message };
}

function reference(prefix: string): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${ts}-${rand}`;
}

function audit(action: string, targetType: string, targetId: string, actorId: string, metadata?: Prisma.InputJsonValue) {
  return writeAuditLog({ actorType: "ADMIN", actorId, action, targetType, targetId, metadata });
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

const orderStatusSchema = z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED", "REFUNDED"]);

export async function adminUpdateOrderStatus(orderId: string, status: string): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const parsed = orderStatusSchema.safeParse(status);
    if (!parsed.success) return { ok: false, error: "Invalid status." };
    const order = await db.order.findUnique({ where: { id: orderId } });
    if (!order) return { ok: false, error: "Order not found." };
    await db.order.update({ where: { id: orderId }, data: { status: parsed.data } });
    await audit("ADMIN_ORDER_STATUS", "Order", orderId, admin.id, { status: parsed.data });
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

const adminOrderSchema = z.object({
  userId: z.string().min(1, "Customer is required"),
  items: z.array(z.object({ productId: z.string().min(1), packageId: z.string().optional(), quantity: z.number().int().min(1).max(1000).default(1) })).min(1),
  currency: z.string().default("USD"),
  notes: z.string().max(2000).optional(),
});

export async function adminCreateOrder(input: z.infer<typeof adminOrderSchema>): Promise<ActionResult<{ orderId: string; reference: string }>> {
  try {
    const admin = await requireAdminApi();
    const parsed = adminOrderSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid order." };
    const { userId, items, currency, notes } = parsed.data;

    const customer = await db.user.findUnique({ where: { id: userId } });
    if (!customer) return { ok: false, error: "Customer not found." };

    const productIds = Array.from(new Set(items.map((i) => i.productId)));
    const products = await db.product.findMany({ where: { id: { in: productIds } }, include: { packages: true } });
    const productMap = new Map(products.map((p) => [p.id, p]));

    let total = BigInt(0);
    const resolved: Array<{ productId: string; productName: string; packageId: string | null; cycle: string; quantity: number; unitPriceCents: bigint }> = [];
    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) return { ok: false, error: `Product not found: ${item.productId}` };
      const pkg = item.packageId ? product.packages.find((x) => x.id === item.packageId) : product.packages[0];
      const qty = item.quantity ?? 1;
      const unit = pkg ? pkg.priceCents + pkg.setupFeeCents : BigInt(0);
      total += unit * BigInt(qty);
      resolved.push({ productId: product.id, productName: pkg ? `${product.name} (${pkg.name})` : product.name, packageId: pkg?.id ?? null, cycle: pkg?.billingCycle ?? "ONCE", quantity: qty, unitPriceCents: unit });
    }

    const orderRef = reference("ORD");
    const invoiceNo = reference("INV");
    const created = await db.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          reference: orderRef,
          userId,
          status: "PENDING",
          totalCents: total,
          currency,
          notes: notes ?? null,
          items: { create: resolved.map((r) => ({ productId: r.productId, packageId: r.packageId, quantity: r.quantity, unitPriceCents: r.unitPriceCents })) },
        },
      });
      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber: invoiceNo,
          userId,
          orderId: order.id,
          subtotalCents: total,
          totalCents: total,
          currency,
          status: "UNPAID",
          dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          items: { create: resolved.map((r) => ({ description: r.productName, amountCents: r.unitPriceCents, quantity: r.quantity })) },
        },
      });
      return { order, invoice };
    });

    await audit("ADMIN_ORDER_CREATED", "Order", created.order.id, admin.id, { customerId: userId });
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { ok: true, data: { orderId: created.order.id, reference: orderRef } };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------

const packageInput = z.object({
  name: z.string().min(1),
  tier: z.enum(["STANDARD", "GROWTH", "ENTERPRISE"]).default("STANDARD"),
  priceCents: z.number().int().min(0),
  setupFeeCents: z.number().int().min(0).default(0),
  billingCycle: z.enum(["MONTHLY", "QUARTERLY", "ANNUALLY", "ONCE"]).default("MONTHLY"),
  isPopular: z.boolean().default(false),
});

const productSchema = z.object({
  name: z.string().min(2).max(160),
  slug: z.string().min(2).max(200),
  type: z.enum(["SERVICE", "DIGITAL"]).default("SERVICE"),
  description: z.string().max(5000).optional(),
  shortDescription: z.string().max(400).optional(),
  categoryId: z.string().optional(),
  status: z.enum(["ACTIVE", "DRAFT", "ARCHIVED"]).default("DRAFT"),
  packages: z.array(packageInput).min(1),
});

export async function createProduct(input: z.infer<typeof productSchema>): Promise<ActionResult<{ id: string }>> {
  try {
    const admin = await requireAdminApi();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid product." };
    const { packages, ...rest } = parsed.data;
    const product = await db.product.create({
      data: {
        ...rest,
        categoryId: rest.categoryId || null,
        description: rest.description ?? null,
        shortDescription: rest.shortDescription ?? null,
        packages: { create: packages.map((p) => ({ name: p.name, tier: p.tier, priceCents: BigInt(p.priceCents), setupFeeCents: BigInt(p.setupFeeCents), billingCycle: p.billingCycle, isPopular: p.isPopular })) },
      },
    });
    await audit("ADMIN_PRODUCT_CREATED", "Product", product.id, admin.id);
    revalidatePath("/admin/products");
    revalidatePath("/admin");
    return { ok: true, data: { id: product.id } };
  } catch (e) {
    return fail(e);
  }
}

export async function updateProductStatus(id: string, status: string): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const parsed = z.enum(["ACTIVE", "DRAFT", "ARCHIVED"]).safeParse(status);
    if (!parsed.success) return { ok: false, error: "Invalid status." };
    await db.product.update({ where: { id }, data: { status: parsed.data } });
    await audit("ADMIN_PRODUCT_STATUS", "Product", id, admin.id, { status: parsed.data });
    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${id}`);
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

const categorySchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(160),
  parentId: z.string().optional(),
  visible: z.boolean().default(true),
});

export async function createCategory(input: z.infer<typeof categorySchema>): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid category." };
    await db.category.create({ data: { name: parsed.data.name, slug: parsed.data.slug, parentId: parsed.data.parentId || null, visible: parsed.data.visible } });
    await audit("ADMIN_CATEGORY_CREATED", "Category", parsed.data.slug, admin.id);
    revalidatePath("/admin/products/categories");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    await db.category.delete({ where: { id } }).catch(() => null);
    await audit("ADMIN_CATEGORY_DELETED", "Category", id, admin.id);
    revalidatePath("/admin/products/categories");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

const requirementSchema = z.object({
  productId: z.string().min(1),
  label: z.string().min(1).max(200),
  fieldType: z.enum(["TEXT", "TEXTAREA", "SELECT", "FILE", "URL", "EMAIL", "PHONE"]).default("TEXT"),
  required: z.boolean().default(false),
  options: z.array(z.string()).optional(),
});

export async function createRequirement(input: z.infer<typeof requirementSchema>): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const parsed = requirementSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid requirement." };
    const count = await db.productRequirement.count({ where: { productId: parsed.data.productId } });
    await db.productRequirement.create({
      data: {
        productId: parsed.data.productId,
        label: parsed.data.label,
        fieldType: parsed.data.fieldType,
        required: parsed.data.required,
        options: parsed.data.options ?? undefined,
        sortOrder: count,
      },
    });
    await audit("ADMIN_REQUIREMENT_CREATED", "ProductRequirement", parsed.data.productId, admin.id);
    revalidatePath("/admin/products/requirements");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteRequirement(id: string): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    await db.productRequirement.delete({ where: { id } }).catch(() => null);
    await audit("ADMIN_REQUIREMENT_DELETED", "ProductRequirement", id, admin.id);
    revalidatePath("/admin/products/requirements");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

const addonSchema = z.object({
  productId: z.string().min(1),
  name: z.string().min(1).max(160),
  priceCents: z.number().int().min(0),
  description: z.string().max(1000).optional(),
});

export async function createAddon(input: z.infer<typeof addonSchema>): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const parsed = addonSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid add-on." };
    await db.productAddon.create({ data: { productId: parsed.data.productId, name: parsed.data.name, priceCents: BigInt(parsed.data.priceCents), description: parsed.data.description ?? null } });
    await audit("ADMIN_ADDON_CREATED", "ProductAddon", parsed.data.productId, admin.id);
    revalidatePath("/admin/products/addons");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteAddon(id: string): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    await db.productAddon.delete({ where: { id } }).catch(() => null);
    await audit("ADMIN_ADDON_DELETED", "ProductAddon", id, admin.id);
    revalidatePath("/admin/products/addons");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Coupons
// ---------------------------------------------------------------------------

const couponSchema = z.object({
  code: z.string().min(2).max(64),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.number().min(0),
  maxUses: z.number().int().min(1).optional(),
  minOrderCents: z.number().int().min(0).default(0),
  expiresAt: z.string().optional(),
  enabled: z.boolean().default(true),
});

export async function createCoupon(input: z.infer<typeof couponSchema>): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const parsed = couponSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid coupon." };
    await db.coupon.create({
      data: {
        code: parsed.data.code.toUpperCase(),
        type: parsed.data.type,
        value: parsed.data.value,
        maxUses: parsed.data.maxUses ?? null,
        minOrderCents: BigInt(parsed.data.minOrderCents),
        expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
        enabled: parsed.data.enabled,
      },
    });
    await audit("ADMIN_COUPON_CREATED", "Coupon", parsed.data.code.toUpperCase(), admin.id);
    revalidatePath("/admin/coupons");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function toggleCoupon(id: string, enabled: boolean): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    await db.coupon.update({ where: { id }, data: { enabled } });
    await audit("ADMIN_COUPON_TOGGLED", "Coupon", id, admin.id, { enabled });
    revalidatePath("/admin/coupons");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteCoupon(id: string): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    await db.coupon.delete({ where: { id } }).catch(() => null);
    await audit("ADMIN_COUPON_DELETED", "Coupon", id, admin.id);
    revalidatePath("/admin/coupons");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Clients: leads
// ---------------------------------------------------------------------------

const leadStatusSchema = z.enum(["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "LOST"]);

export async function updateLeadStatus(id: string, status: string): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const parsed = leadStatusSchema.safeParse(status);
    if (!parsed.success) return { ok: false, error: "Invalid status." };
    await db.lead.update({ where: { id }, data: { status: parsed.data } });
    await audit("ADMIN_LEAD_STATUS", "Lead", id, admin.id, { status: parsed.data });
    revalidatePath("/admin/customers");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

const leadSchema = z.object({
  name: z.string().min(1).max(160),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().max(40).optional(),
  company: z.string().max(160).optional(),
  source: z.string().max(80).optional(),
});

export async function createLead(input: z.infer<typeof leadSchema>): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const parsed = leadSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid lead." };
    await db.lead.create({
      data: {
        name: parsed.data.name.trim(),
        email: parsed.data.email || null,
        phone: parsed.data.phone || null,
        company: parsed.data.company || null,
        source: parsed.data.source || "Manual",
        status: "NEW",
      },
    });
    await audit("ADMIN_LEAD_CREATED", "Lead", parsed.data.name, admin.id);
    revalidatePath("/admin/customers");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Support
// ---------------------------------------------------------------------------

const ticketStatusSchema = z.enum(["OPEN", "AWAITING_REPLY", "IN_PROGRESS", "RESOLVED", "CLOSED"]);

export async function adminReplyToTicket(ticketId: string, body: string): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const clean = body.trim();
    if (clean.length < 2) return { ok: false, error: "Message is too short." };
    const ticket = await db.ticket.findUnique({ where: { id: ticketId } });
    if (!ticket) return { ok: false, error: "Ticket not found." };
    await db.$transaction([
      db.ticketMessage.create({ data: { ticketId, senderId: admin.id, senderType: "ADMIN", body: clean } }),
      db.ticket.update({ where: { id: ticketId }, data: { updatedAt: new Date(), status: "AWAITING_REPLY" } }),
    ]);
    await audit("ADMIN_TICKET_REPLY", "Ticket", ticketId, admin.id);
    revalidatePath(`/admin/support/${ticketId}`);
    revalidatePath("/admin/support");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function adminUpdateTicketStatus(ticketId: string, status: string): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const parsed = ticketStatusSchema.safeParse(status);
    if (!parsed.success) return { ok: false, error: "Invalid status." };
    await db.ticket.update({ where: { id: ticketId }, data: { status: parsed.data, updatedAt: new Date() } });
    await audit("ADMIN_TICKET_STATUS", "Ticket", ticketId, admin.id, { status: parsed.data });
    revalidatePath(`/admin/support/${ticketId}`);
    revalidatePath("/admin/support");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function adminAssignTicket(ticketId: string, assigneeId: string): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    await db.ticket.update({ where: { id: ticketId }, data: { assignedTo: assigneeId || null, updatedAt: new Date() } });
    await audit("ADMIN_TICKET_ASSIGN", "Ticket", ticketId, admin.id, { assigneeId });
    revalidatePath(`/admin/support/${ticketId}`);
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

const predefinedSchema = z.object({ name: z.string().min(1).max(160), body: z.string().min(1).max(5000), departmentId: z.string().optional() });

export async function createPredefinedReply(input: z.infer<typeof predefinedSchema>): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const parsed = predefinedSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid response." };
    await db.predefinedReply.create({ data: { name: parsed.data.name, body: parsed.data.body, departmentId: parsed.data.departmentId || null } });
    await audit("ADMIN_PREDEFINED_CREATED", "PredefinedReply", parsed.data.name, admin.id);
    revalidatePath("/admin/support/replies");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function deletePredefinedReply(id: string): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    await db.predefinedReply.delete({ where: { id } }).catch(() => null);
    await audit("ADMIN_PREDEFINED_DELETED", "PredefinedReply", id, admin.id);
    revalidatePath("/admin/support/replies");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function saveCustomFields(fields: Array<{ id: string; label: string; fieldType: string; required: boolean; department: string | null }>): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    await db.setting.upsert({ where: { key: "support.customFields" }, update: { value: fields }, create: { key: "support.customFields", value: fields } });
    await audit("ADMIN_CUSTOM_FIELDS_SAVED", "Setting", "support.customFields", admin.id);
    revalidatePath("/admin/support/fields");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function saveCustomStatuses(statuses: Array<{ id: string; label: string; color: string }>): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    await db.setting.upsert({ where: { key: "support.customStatuses" }, update: { value: statuses }, create: { key: "support.customStatuses", value: statuses } });
    await audit("ADMIN_CUSTOM_STATUSES_SAVED", "Setting", "support.customStatuses", admin.id);
    revalidatePath("/admin/support/statuses");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Notifications (broadcast)
// ---------------------------------------------------------------------------

const notifySchema = z.object({ type: z.string().min(1).max(40), title: z.string().min(1).max(200), body: z.string().min(1).max(2000), href: z.string().max(300).optional() });

export async function sendNotification(input: z.infer<typeof notifySchema>): Promise<ActionResult<{ recipients: number }>> {
  try {
    const admin = await requireAdminApi();
    const parsed = notifySchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid notification." };
    const users = await db.user.findMany({ where: { role: "USER" }, select: { id: true } });
    if (users.length > 0) {
      await db.notification.createMany({
        data: users.map((u) => ({ userId: u.id, type: parsed.data.type, title: parsed.data.title, body: parsed.data.body, href: parsed.data.href ?? null })),
      });
    }
    await audit("ADMIN_NOTIFICATION_SENT", "Notification", parsed.data.type, admin.id, { recipients: users.length });
    revalidatePath("/admin/support/notifications");
    return { ok: true, data: { recipients: users.length } };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Knowledge Base
// ---------------------------------------------------------------------------

const kbSchema = z.object({ title: z.string().min(2).max(200), slug: z.string().min(2).max(200), category: z.string().min(1).max(80), bodyHtml: z.string().min(1), published: z.boolean().default(false) });

export async function createKbArticle(input: z.infer<typeof kbSchema>): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const parsed = kbSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid article." };
    await db.knowledgeBase.create({ data: parsed.data });
    await audit("ADMIN_KB_CREATED", "KnowledgeBase", parsed.data.slug, admin.id);
    revalidatePath("/admin/kb");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteKbArticle(id: string): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    await db.knowledgeBase.delete({ where: { id } }).catch(() => null);
    await audit("ADMIN_KB_DELETED", "KnowledgeBase", id, admin.id);
    revalidatePath("/admin/kb");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Integrations (central vault)
// ---------------------------------------------------------------------------

const integrationSchema = z.object({
  category: z.enum(["payment", "oauth", "email", "storage", "captcha"]),
  provider: z.string().min(1).max(64),
  enabled: z.boolean().default(true),
  config: z.record(z.unknown()),
});

export async function saveIntegration(input: z.infer<typeof integrationSchema>): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const parsed = integrationSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid integration." };
    // Merge with existing config so unchanged/masked fields are preserved.
    const existing = await getIntegrationConfig(parsed.data.category, parsed.data.provider);
    const merged: Record<string, unknown> = { ...(existing?.config ?? {}), ...parsed.data.config };
    await saveIntegrationConfig({ category: parsed.data.category, provider: parsed.data.provider, enabled: parsed.data.enabled, config: merged });
    await audit("ADMIN_INTEGRATION_SAVED", "Integration", `${parsed.data.category}:${parsed.data.provider}`, admin.id);
    revalidatePath("/admin/integrations");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}