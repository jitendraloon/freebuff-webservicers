import { NextResponse } from "next/server";
import { isDbUnavailableError } from "@/server/api-helpers";
import { db } from "@/server/db";

/** GET /api/health — liveness + database connectivity. */
export async function GET() {
  const startedAt = Date.now();
  try {
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json({
      ok: true,
      status: "healthy",
      database: "up",
      latencyMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    if (isDbUnavailableError(err)) {
      return NextResponse.json(
        { ok: false, status: "degraded", database: "down", timestamp: new Date().toISOString() },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { ok: false, status: "error", timestamp: new Date().toISOString() },
      { status: 500 },
    );
  }
}