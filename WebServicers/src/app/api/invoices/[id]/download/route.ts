import { NextResponse, type NextRequest } from "next/server";
import { getSessionFromCookies } from "@/server/auth/session";
import type { SessionUserRecord } from "@/server/auth/rbac";
import { db } from "@/server/db";
import { formatMoney, formatDate } from "@/lib/formatters";

export const dynamic = "force-dynamic";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** GET /api/invoices/[id]/download — HTML invoice attachment (ownership-checked). */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSessionFromCookies<SessionUserRecord>();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const invoice = await db.invoice
    .findFirst({
      where: { id, userId: session.user.id },
      include: { items: true, order: { select: { reference: true } } },
    })
    .catch(() => null);

  if (!invoice) {
    return NextResponse.json({ ok: false, error: "Invoice not found." }, { status: 404 });
  }

  const rows = invoice.items
    .map(
      (item) => `<tr>
        <td>${escapeHtml(item.description)}</td>
        <td class="num">${item.quantity}</td>
        <td class="num">${escapeHtml(formatMoney(item.amountCents, invoice.currency))}</td>
      </tr>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Invoice ${escapeHtml(invoice.invoiceNumber)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #14232b; margin: 0; padding: 40px; background: #fcfbf7; }
  .sheet { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #ddd3c5; border-radius: 12px; padding: 40px; }
  .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #e5e0d8; padding-bottom: 24px; margin-bottom: 24px; }
  .brand { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; }
  .muted { color: #535862; font-size: 13px; }
  .status { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #eef0ff; color: #4b58b5; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; }
  th { background: #f5f5f9; color: #535862; font-size: 12px; font-weight: 500; text-align: left; padding: 10px 12px; border-bottom: 1px solid #e5e0d8; }
  td { padding: 11px 12px; border-bottom: 1px solid #eee; font-size: 13px; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .totals { max-width: 280px; margin-left: auto; }
  .totals div { display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; }
  .totals .grand { border-top: 1px solid #e5e0d8; margin-top: 6px; padding-top: 10px; font-weight: 700; font-size: 15px; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
  .label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #535862; }
  @media print { body { background: #fff; padding: 0; } .sheet { border: 0; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="head">
      <div>
        <div class="brand">WebServicers</div>
        <div class="muted">${escapeHtml(session.user.email)}</div>
      </div>
      <div style="text-align:right">
        <div style="font-weight:700;font-size:15px">${escapeHtml(invoice.invoiceNumber)}</div>
        <span class="status">${escapeHtml(invoice.status)}</span>
        <div class="muted" style="margin-top:8px">Issued: ${escapeHtml(formatDate(invoice.createdAt))}</div>
        ${invoice.dueAt ? `<div class="muted">Due: ${escapeHtml(formatDate(invoice.dueAt))}</div>` : ""}
        ${invoice.paidAt ? `<div class="muted">Paid: ${escapeHtml(formatDate(invoice.paidAt))}</div>` : ""}
      </div>
    </div>

    <div class="grid2">
      <div>
        <div class="label">Bill To</div>
        <div style="font-weight:600;margin-top:6px">${escapeHtml(session.user.name)}</div>
        <div class="muted">${escapeHtml(session.user.email)}</div>
      </div>
      <div style="text-align:right">
        <div class="label">Related Order</div>
        <div style="margin-top:6px">${invoice.order?.reference ? escapeHtml(invoice.order.reference) : "—"}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr><th>Description</th><th class="num">Qty</th><th class="num">Amount</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="totals">
      <div><span class="muted">Subtotal</span><span>${escapeHtml(formatMoney(invoice.subtotalCents, invoice.currency))}</span></div>
      ${invoice.discountCents > 0n ? `<div><span class="muted">Discount</span><span>-${escapeHtml(formatMoney(invoice.discountCents, invoice.currency))}</span></div>` : ""}
      <div><span class="muted">Tax</span><span>${escapeHtml(formatMoney(invoice.taxCents, invoice.currency))}</span></div>
      <div class="grand"><span>Total</span><span>${escapeHtml(formatMoney(invoice.totalCents, invoice.currency))}</span></div>
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.html"`,
      "Cache-Control": "no-store",
    },
  });
}