/** Resolve the canonical site origin from request or environment. */
export function getSiteUrl(path = ""): string {
  let base = "";
  if (typeof window !== "undefined" && window.location?.origin) {
    base = window.location.origin;
  } else if (process.env.NEXT_PUBLIC_APP_URL) {
    base = process.env.NEXT_PUBLIC_APP_URL;
  } else if (process.env.APP_URL) {
    base = process.env.APP_URL;
  } else {
    base = "http://localhost:3000";
  }
  base = base.replace(/\/+$/, "");
  if (!path) return base;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

export function getSiteDomain(): string {
  try {
    return new URL(getSiteUrl()).hostname;
  } catch {
    return "localhost";
  }
}

/** Generate a domain-matching email, e.g. support@yourdomain.com. */
export function getDynamicEmail(prefix = "support"): string {
  const domain = getSiteDomain();
  if (domain === "localhost" || domain === "127.0.0.1") {
    return `${prefix}@webservicers.com`;
  }
  return `${prefix}@${domain}`;
}