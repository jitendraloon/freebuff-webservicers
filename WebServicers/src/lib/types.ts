import type {
  InvoiceStatus,
  OrderStatus,
  SupportedCurrency,
  TicketPriority,
  TicketStatus,
} from "./constants";

export type UserRole = "USER" | "STAFF" | "ADMIN";
export type UserStatus = "ACTIVE" | "SUSPENDED" | "BANNED";
export type KycStatus = "NONE" | "PENDING" | "VERIFIED" | "REJECTED";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  twoFactorEnabled: boolean;
  createdAt: string;
}

export interface Product {
  id: string;
  categoryId: string | null;
  name: string;
  slug: string;
  type: "SERVICE" | "DIGITAL";
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  shortDescription?: string | null;
  description?: string | null;
  imageUrl?: string | null;
}

export interface Order {
  id: string;
  reference: string;
  userId: string;
  status: OrderStatus;
  totalCents: number;
  currency: SupportedCurrency | string;
  briefJson?: Record<string, unknown> | null;
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  userId: string;
  orderId?: string | null;
  subtotalCents: number;
  taxCents: number;
  discountCents: number;
  totalCents: number;
  currency: SupportedCurrency | string;
  status: InvoiceStatus;
  dueAt?: string | null;
  paidAt?: string | null;
  createdAt: string;
}

export interface Ticket {
  id: string;
  ticketNumber: string;
  userId: string;
  departmentId?: string | null;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignedTo?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface BalanceMovement {
  id: string;
  userId: string;
  type: "CREDIT" | "DEBIT";
  amountCents: number;
  currency: string;
  reference?: string | null;
  description?: string | null;
  createdAt: string;
}