import fs from "node:fs";
import path from "node:path";

let envLoaded = false;

/**
 * Load .env / .env.local into process.env. Safe to call repeatedly.
 * In production, real environment variables take precedence.
 */
export function ensureEnvLoaded(force = false): void {
  if (!force && envLoaded) return;

  const rootDir = process.cwd();
  const candidates = [path.join(rootDir, ".env.local"), path.join(rootDir, ".env")];

  for (const file of candidates) {
    if (!fs.existsSync(file)) continue;
    try {
      const text = fs.readFileSync(file, "utf8");
      for (const line of text.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eq = trimmed.indexOf("=");
        if (eq <= 0) continue;
        const key = trimmed.slice(0, eq).trim();
        let val = trimmed.slice(eq + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) process.env[key] = val;
      }
    } catch (err) {
      console.error("[env] Failed to load", file, err);
    }
  }
  envLoaded = true;
}

/** Require that a secret env var is present (throws in production if missing). */
export function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value || value.startsWith("change-me-")) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(`Missing required environment variable: ${name}`);
    }
    return `dev-fallback-${name}`;
  }
  return value;
}

ensureEnvLoaded();