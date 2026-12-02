import { decrypt, encrypt } from "@/server/crypto";
import { db } from "@/server/db";
import type { IntegrationCategory } from "@/lib/constants";

export interface IntegrationConfigResult<T = Record<string, unknown>> {
  provider: string;
  category: string;
  enabled: boolean;
  config: T | null;
}

/**
 * Read a decrypted integration config from the central vault.
 * Credentials live ONLY in the `Integration` table — never duplicated elsewhere.
 */
export async function getIntegrationConfig<T = Record<string, unknown>>(
  category: IntegrationCategory | string,
  provider: string,
): Promise<IntegrationConfigResult<T> | null> {
  const record = await db.integration
    .findUnique({ where: { category_provider: { category, provider } } })
    .catch(() => null);
  if (!record || !record.enabled || !record.configEnc) return null;

  try {
    const config = JSON.parse(decrypt(record.configEnc)) as T;
    return { provider, category, enabled: true, config };
  } catch {
    return null;
  }
}

/** Return the first enabled integration in a category (e.g. default SMTP). */
export async function getActiveIntegrationForCategory<T = Record<string, unknown>>(
  category: IntegrationCategory | string,
): Promise<IntegrationConfigResult<T> | null> {
  const record = await db.integration
    .findFirst({ where: { category, enabled: true } })
    .catch(() => null);
  if (!record || !record.configEnc) return null;
  try {
    const config = JSON.parse(decrypt(record.configEnc)) as T;
    return { provider: record.provider, category, enabled: true, config };
  } catch {
    return null;
  }
}

/** Create or update an integration's encrypted config in the vault. */
export async function saveIntegrationConfig(params: {
  category: string;
  provider: string;
  enabled: boolean;
  config: Record<string, unknown>;
}): Promise<void> {
  const configEnc = encrypt(JSON.stringify(params.config));
  await db.integration.upsert({
    where: { category_provider: { category: params.category, provider: params.provider } },
    update: { enabled: params.enabled, configEnc },
    create: {
      category: params.category,
      provider: params.provider,
      enabled: params.enabled,
      configEnc,
    },
  });
}

/** List integrations with masked secrets (safe for API responses). */
export async function listIntegrationsMasked(): Promise<
  Array<{ id: string; category: string; provider: string; enabled: boolean; hasConfig: boolean; config: Record<string, unknown> | null }>
> {
  const records = await db.integration.findMany().catch(() => []);
  return records.map((r) => {
    let config: Record<string, unknown> | null = null;
    if (r.configEnc) {
      try {
        const parsed = JSON.parse(decrypt(r.configEnc)) as Record<string, unknown>;
        config = maskConfig(parsed);
      } catch {
        config = null;
      }
    }
    return {
      id: r.id,
      category: r.category,
      provider: r.provider,
      enabled: r.enabled,
      hasConfig: Boolean(r.configEnc),
      config,
    };
  });
}

function maskConfig(config: Record<string, unknown>): Record<string, unknown> {
  const sensitive = /(key|secret|token|password|pass|auth|private)/i;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(config)) {
    if (typeof v === "string" && sensitive.test(k)) {
      out[k] = v.length <= 8 ? "••••••••" : `${v.slice(0, 4)}••••${v.slice(-4)}`;
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = maskConfig(v as Record<string, unknown>);
    } else {
      out[k] = v;
    }
  }
  return out;
}