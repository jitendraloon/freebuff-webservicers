import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  assertSameOrigin,
  getClientIp,
  handleApiError,
  parseJsonBody,
  requireAuth,
  verifyCsrf,
  writeAuditLog,
} from "@/server/api-helpers";
import { listIntegrationsMasked, saveIntegrationConfig } from "@/server/integrations/vault";
import { INTEGRATION_CATEGORIES } from "@/lib/constants";

const saveSchema = z.object({
  category: z.enum(INTEGRATION_CATEGORIES),
  provider: z.string().trim().min(1).max(64),
  enabled: z.boolean().default(true),
  config: z.record(z.unknown()),
});

/** GET /api/integrations — list vault integrations (secrets masked). Admin only. */
export async function GET() {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.ok) return auth.response;
  try {
    const integrations = await listIntegrationsMasked();
    return NextResponse.json({ ok: true, integrations });
  } catch (err) {
    return handleApiError(err, "GET /api/integrations");
  }
}

/** POST /api/integrations — create/update an integration config. Admin only. */
export async function POST(request: NextRequest) {
  const csrfError = verifyCsrf(request);
  if (csrfError) return csrfError;
  const originError = assertSameOrigin(request);
  if (originError) return originError;

  const auth = await requireAuth(["ADMIN"]);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request, saveSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await saveIntegrationConfig({
      category: parsed.data.category,
      provider: parsed.data.provider,
      enabled: parsed.data.enabled ?? true,
      config: parsed.data.config,
    });
    await writeAuditLog({
      actorType: "ADMIN",
      actorId: auth.session.user.id,
      action: "INTEGRATION_SAVED",
      targetType: "Integration",
      targetId: `${parsed.data.category}:${parsed.data.provider}`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent"),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, "POST /api/integrations");
  }
}