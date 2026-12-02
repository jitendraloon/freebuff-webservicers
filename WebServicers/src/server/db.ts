import { PrismaClient } from "@prisma/client";
import { ensureEnvLoaded } from "./env";

ensureEnvLoaded();

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  activeUrl: string | undefined;
};

/**
 * Return a cached PrismaClient, recreating it if DATABASE_URL changed
 * (e.g. after the installer writes a fresh .env without a process restart).
 */
export function getPrismaClient(): PrismaClient {
  ensureEnvLoaded(true);
  const currentUrl = process.env.DATABASE_URL;

  if (globalForPrisma.prisma && globalForPrisma.activeUrl === currentUrl) {
    return globalForPrisma.prisma;
  }

  const client = new PrismaClient({
    ...(currentUrl ? { datasources: { db: { url: currentUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

  globalForPrisma.prisma = client;
  globalForPrisma.activeUrl = currentUrl;
  return client;
}

/** Transparent proxy so `db.<model>` always targets the active client. */
export const db = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrismaClient();
    const value = (client as unknown as Record<string | symbol, unknown>)[prop];
    if (typeof value === "function") {
      return (value as (...args: unknown[]) => unknown).bind(client);
    }
    return value;
  },
});

export const prisma = db;
export default db;