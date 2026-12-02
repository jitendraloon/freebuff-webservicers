export const SESSION_COOKIE_NAME = "ws_session" as const;
export const CSRF_COOKIE_NAME = "ws_csrf" as const;
export const CSRF_HEADER = "x-csrf-token" as const;

export const DEFAULT_CURRENCY = "USD" as const;

export const SUPPORTED_CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "INR",
  "AUD",
  "CAD",
] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export const SUPPORTED_LANGUAGES = [
  "en",
  "es",
  "fr",
  "de",
  "pt",
  "hi",
  "ar",
] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const ORDER_STATUSES = [
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "REFUNDED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const INVOICE_STATUSES = [
  "DRAFT",
  "UNPAID",
  "PAID",
  "OVERDUE",
  "CANCELLED",
  "REFUNDED",
] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const TICKET_STATUSES = [
  "OPEN",
  "AWAITING_REPLY",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

/** Integration categories supported by the central vault. */
export const INTEGRATION_CATEGORIES = [
  "payment",
  "oauth",
  "email",
  "storage",
  "captcha",
] as const;
export type IntegrationCategory = (typeof INTEGRATION_CATEGORIES)[number];