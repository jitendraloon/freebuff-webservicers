"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { db } from "@/server/db";
import { requireUser } from "@/server/dashboard/data";
import { encrypt } from "@/server/crypto";
import { buildOtpAuthUrl, buildOtpQrCode, generateTotpSecret, verifyTotpToken } from "@/server/auth/totp";
import { writeAuditLog } from "@/server/api-helpers";
import { orderSchema, ticketSchema } from "@/lib/validators";

type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function fail(error: unknown): ActionResult<never> {
  const message = error instanceof Error ? error.message : "Something went wrong.";
  return { ok: false, error: message };
}

function reference(prefix: string): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${ts}-${rand}`;
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export async function placeOrder(input: z.infer<typeof orderSchema>): Promise<ActionResult<{ orderId: string; reference: string; invoiceId: string }>> {
  try {
    const user = await requireUser();
    const parsed = orderSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid order." };
    const { items, currency, couponCode, briefJson } = parsed.data;

    const productIds = Array.from(new Set(items.map((i) => i.productId)));
    const packageIds = Array.from(new Set(items.map((i) => i.packageId).filter((id): id is string => Boolean(id))));

    const [products, packages] = await Promise.all([
      db.product.findMany({ where: { id: { in: productIds } }, include: { packages: { orderBy: { sortOrder: "asc" } } } }),
      packageIds.length ? db.productPackage.findMany({ where: { id: { in: packageIds } } }) : Promise.resolve([]),
    ]);
    const productMap = new Map(products.map((p) => [p.id, p]));
    const packageMap = new Map(packages.map((p) => [p.id, p]));

    let subtotal = BigInt(0);
    const resolved: Array<{ productId: string; productName: string; packageId: string | null; cycle: string; quantity: number; unitPriceCents: bigint }> = [];
    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product || product.status !== "ACTIVE") return { ok: false, error: `Product unavailable: ${item.productId}` };
      const pkg = item.packageId ? packageMap.get(item.packageId) : product.packages[0];
      if (item.packageId && (!pkg || pkg.productId !== product.id)) return { ok: false, error: "Invalid package." };
      const qty = item.quantity ?? 1;
      const unit = pkg ? pkg.priceCents + pkg.setupFeeCents : BigInt(0);
      subtotal += unit * BigInt(qty);
      resolved.push({ productId: product.id, productName: pkg ? `${product.name} (${pkg.name})` : product.name, packageId: pkg?.id ?? null, cycle: pkg?.billingCycle ?? "ONCE", quantity: qty, unitPriceCents: unit });
    }

    let discount = BigInt(0);
    let couponId: string | null = null;
    if (couponCode) {
      const coupon = await db.coupon.findUnique({ where: { code: couponCode.toUpperCase() } });
      if (!coupon || !coupon.enabled) return { ok: false, error: "Invalid coupon." };
      if (coupon.expiresAt && coupon.expiresAt < new Date()) return { ok: false, error: "Coupon expired." };
      if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) return { ok: false, error: "Coupon limit reached." };
      if (subtotal < coupon.minOrderCents) return { ok: false, error: "Coupon minimum not met." };
      discount = coupon.type === "PERCENT" ? BigInt(Math.floor((Number(subtotal) * coupon.value) / 100)) : BigInt(Math.round(coupon.value * 100));
      if (discount > subtotal) discount = subtotal;
      couponId = coupon.id;
    }

    const total = subtotal - discount;
    const orderRef = reference("ORD");
    const invoiceNo = reference("INV");
    const dueAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const created = await db.$transaction(async (tx) => {
      if (couponId) await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } });
      const order = await tx.order.create({
        data: {
          reference: orderRef,
          userId: user.id,
          status: "PENDING",
          totalCents: total,
          currency,
          briefJson: (briefJson ?? undefined) as Prisma.InputJsonValue | undefined,
          items: { create: resolved.map((r) => ({ productId: r.productId, packageId: r.packageId, quantity: r.quantity, unitPriceCents: r.unitPriceCents })) },
        },
      });
      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber: invoiceNo,
          userId: user.id,
          orderId: order.id,
          subtotalCents: subtotal,
          discountCents: discount,
          totalCents: total,
          currency,
          status: total === BigInt(0) ? "PAID" : "UNPAID",
          paidAt: total === BigInt(0) ? new Date() : null,
          dueAt,
          items: { create: resolved.map((r) => ({ description: r.productName, amountCents: r.unitPriceCents, quantity: r.quantity })) },
        },
      });
      await tx.clientService.createMany({
        data: resolved.map((r) => ({ orderId: order.id, userId: user.id, productId: r.productId, packageId: r.packageId, cycle: r.cycle as never, status: total === BigInt(0) ? "ACTIVE" : "PENDING", activatedAt: total === BigInt(0) ? new Date() : null })),
      });
      return { order, invoice };
    });

    await writeAuditLog({ actorType: "USER", actorId: user.id, action: "ORDER_CREATED", targetType: "Order", targetId: created.order.id });
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/orders");
    return { ok: true, data: { orderId: created.order.id, reference: orderRef, invoiceId: created.invoice.id } };
  } catch (e) {
    return fail(e);
  }
}

export async function submitRequirements(orderId: string, values: Record<string, string>): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const order = await db.order.findFirst({ where: { id: orderId, userId: user.id } });
    if (!order) return { ok: false, error: "Order not found." };
    const brief = { ...((order.briefJson ?? {}) as Record<string, unknown>), ...values };
    await db.order.update({ where: { id: order.id }, data: { briefJson: brief as Prisma.InputJsonValue } });
    revalidatePath(`/dashboard/orders/${orderId}`);
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Tickets
// ---------------------------------------------------------------------------

export async function createTicket(input: z.infer<typeof ticketSchema>): Promise<ActionResult<{ ticketId: string; ticketNumber: string }>> {
  try {
    const user = await requireUser();
    const parsed = ticketSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid ticket." };
    const ticketNumber = reference("TKT");
    const ticket = await db.ticket.create({
      data: {
        ticketNumber,
        userId: user.id,
        departmentId: parsed.data.departmentId ?? null,
        subject: parsed.data.subject,
        body: parsed.data.body,
        priority: parsed.data.priority,
        status: "OPEN",
        messages: { create: { senderId: user.id, senderType: "USER", body: parsed.data.body } },
      },
    });
    await writeAuditLog({ actorType: "USER", actorId: user.id, action: "TICKET_CREATED", targetType: "Ticket", targetId: ticket.id });
    revalidatePath("/dashboard/support");
    return { ok: true, data: { ticketId: ticket.id, ticketNumber } };
  } catch (e) {
    return fail(e);
  }
}

export async function replyToTicket(ticketId: string, body: string): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const clean = body.trim();
    if (clean.length < 2) return { ok: false, error: "Message is too short." };
    const ticket = await db.ticket.findFirst({ where: { id: ticketId, userId: user.id } });
    if (!ticket) return { ok: false, error: "Ticket not found." };
    await db.$transaction([
      db.ticketMessage.create({ data: { ticketId: ticket.id, senderId: user.id, senderType: "USER", body: clean } }),
      db.ticket.update({
        where: { id: ticket.id },
        data: { updatedAt: new Date(), status: ticket.status === "RESOLVED" || ticket.status === "CLOSED" ? "OPEN" : ticket.status },
      }),
    ]);
    revalidatePath(`/dashboard/support/${ticketId}`);
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Balance
// ---------------------------------------------------------------------------

export async function addFunds(amountCents: number, gateway: string): Promise<ActionResult<{ credited: boolean; invoiceId?: string }>> {
  try {
    const user = await requireUser();
    if (!Number.isInteger(amountCents) || amountCents <= 0) return { ok: false, error: "Invalid amount." };
    if (amountCents > 100_000_000) return { ok: false, error: "Amount exceeds limit." };

    if (gateway === "wallet") {
      await db.balanceMovement.create({
        data: { userId: user.id, type: "CREDIT", amountCents: BigInt(amountCents), currency: "USD", reference: reference("DEP"), description: "Internal wallet top-up" },
      });
      await writeAuditLog({ actorType: "USER", actorId: user.id, action: "WALLET_TOPUP", targetType: "User", targetId: user.id });
      revalidatePath("/dashboard/balance");
      revalidatePath("/dashboard");
      return { ok: true, data: { credited: true } };
    }

    // External gateway: create an unpaid invoice + initiated payment event.
    const invoiceNo = reference("INV");
    const invoice = await db.invoice.create({
      data: {
        invoiceNumber: invoiceNo,
        userId: user.id,
        subtotalCents: BigInt(amountCents),
        totalCents: BigInt(amountCents),
        currency: "USD",
        status: "UNPAID",
        dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        items: { create: [{ description: "Wallet top-up", amountCents: BigInt(amountCents), quantity: 1 }] },
      },
    });
    await db.paymentEvent.create({
      data: { gatewaySlug: gateway, invoiceId: invoice.id, amountCents: BigInt(amountCents), currency: "USD", status: "INITIATED", metadata: { initiatedBy: user.id } },
    });
    revalidatePath("/dashboard/invoices");
    return { ok: true, data: { credited: false, invoiceId: invoice.id } };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Profile & security
// ---------------------------------------------------------------------------

export async function updateProfile(name: string): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const clean = name.trim();
    if (clean.length < 2 || clean.length > 100) return { ok: false, error: "Name must be 2–100 characters." };
    await db.user.update({ where: { id: user.id }, data: { name: clean } });
    revalidatePath("/dashboard/profile");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function beginTwoFactor(): Promise<ActionResult<{ otpauthUrl: string; qrCode: string; secret: string }>> {
  try {
    const user = await requireUser();
    const secret = generateTotpSecret();
    // Store encrypted but keep disabled until verified.
    await db.user.update({ where: { id: user.id }, data: { twoFactorSecret: encrypt(secret), twoFactorEnabled: false } });
    const otpauthUrl = buildOtpAuthUrl(user.email, secret);
    const qrCode = await buildOtpQrCode(otpauthUrl);
    return { ok: true, data: { otpauthUrl, qrCode, secret } };
  } catch (e) {
    return fail(e);
  }
}

export async function verifyTwoFactor(code: string): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const stored = user.twoFactorSecret;
    if (!stored) return { ok: false, error: "2FA not initiated." };
    let secret = stored;
    if (stored.includes(":")) {
      const { decrypt } = await import("@/server/crypto");
      try {
        secret = decrypt(stored);
      } catch {
        /* use raw */
      }
    }
    if (!verifyTotpToken(secret, code)) return { ok: false, error: "Invalid code." };
    await db.user.update({ where: { id: user.id }, data: { twoFactorEnabled: true } });
    revalidatePath("/dashboard/profile");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function disableTwoFactor(code: string): Promise<ActionResult> {
  try {
    const user = await requireUser();
    if (!user.twoFactorEnabled || !user.twoFactorSecret) return { ok: false, error: "2FA is not enabled." };
    let secret = user.twoFactorSecret;
    if (secret.includes(":")) {
      const { decrypt } = await import("@/server/crypto");
      try {
        secret = decrypt(secret);
      } catch {
        /* use raw */
      }
    }
    if (!verifyTotpToken(secret, code)) return { ok: false, error: "Invalid code." };
    await db.user.update({ where: { id: user.id }, data: { twoFactorEnabled: false, twoFactorSecret: null } });
    revalidatePath("/dashboard/profile");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}

export async function revokeSession(sessionId: string): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const session = await db.session.findFirst({ where: { id: sessionId, userId: user.id } });
    if (!session) return { ok: false, error: "Session not found." };
    await db.session.delete({ where: { id: session.id } });
    revalidatePath("/dashboard/profile");
    return { ok: true, data: undefined };
  } catch (e) {
    return fail(e);
  }
}
// ---------------------------------------------------------------------------
// Invoices / payments
// ---------------------------------------------------------------------------

export async function payInvoice(
  invoiceId: string,
  gateway: string,
): Promise<ActionResult<{ paid: boolean }>> {
  try {
    const user = await requireUser();
    const invoice = await db.invoice.findFirst({ where: { id: invoiceId, userId: user.id } });
    if (!invoice) return { ok: false, error: "Invoice not found." };
    if (invoice.status === "PAID") return { ok: true, data: { paid: true } };
    if (invoice.status !== "UNPAID" && invoice.status !== "OVERDUE") {
      return { ok: false, error: "Invoice is not payable." };
    }

    if (gateway === "wallet") {
      const balance = await db.balanceMovement.findMany({
        where: { userId: user.id, currency: invoice.currency },
        select: { type: true, amountCents: true },
      });
      const available = balance.reduce(
        (acc, m) => (m.type === "CREDIT" ? acc + Number(m.amountCents) : acc - Number(m.amountCents)),
        0,
      );
      if (available < Number(invoice.totalCents)) {
        return { ok: false, error: "Insufficient wallet balance." };
      }
      await db.$transaction([
        db.balanceMovement.create({
          data: {
            userId: user.id,
            type: "DEBIT",
            amountCents: invoice.totalCents,
            currency: invoice.currency,
            reference: invoice.invoiceNumber,
            description: `Payment for invoice ${invoice.invoiceNumber}`,
          },
        }),
        db.invoice.update({
          where: { id: invoice.id },
          data: { status: "PAID", paidAt: new Date() },
        }),
        db.paymentEvent.create({
          data: {
            gatewaySlug: "wallet",
            invoiceId: invoice.id,
            amountCents: invoice.totalCents,
            currency: invoice.currency,
            status: "SUCCESS",
          },
        }),
      ]);
      await writeAuditLog({
        actorType: "USER",
        actorId: user.id,
        action: "INVOICE_PAID",
        targetType: "Invoice",
        targetId: invoice.id,
        metadata: { gateway },
      });
      revalidatePath("/dashboard/invoices");
      revalidatePath(`/dashboard/invoices/${invoiceId}`);
      revalidatePath("/dashboard/balance");
      return { ok: true, data: { paid: true } };
    }

    // External gateway: record an initiated payment event.
    await db.paymentEvent.create({
      data: {
        gatewaySlug: gateway,
        invoiceId: invoice.id,
        amountCents: invoice.totalCents,
        currency: invoice.currency,
        status: "INITIATED",
        metadata: { initiatedBy: user.id },
      },
    });
    revalidatePath(`/dashboard/invoices/${invoiceId}`);
    return { ok: true, data: { paid: false } };
  } catch (e) {
    return fail(e);
  }
}
