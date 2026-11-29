"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowUpCircle,
  ArrowUpRight,
  BarChart3,
  Bell,
  Bot,
  BookOpen,
  Building,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Database,
  DollarSign,
  FileText,
  Flag,
  FolderKanban,
  FolderTree,
  Globe,
  Handshake,
  HardDrive,
  HeadphonesIcon,
  Home,
  Image,
  KeyRound,
  Layers,
  LayoutDashboard,
  Link as LinkIcon,
  Lock,
  Mail,
  Megaphone,
  MessageSquare,
  Package,
  Percent,
  PlusCircle,
  Receipt,
  Repeat,
  Search,
  Server,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Sliders,
  Sparkles,
  Tag,
  Target,
  Ticket,
  User,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  Webhook,
  Workflow,
  Wrench,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  hidden?: boolean; // Hidden from sidebar but accessible (e.g., detail pages)
}

interface NavDomain {
  id: string;
  label: string;
  items: NavItem[];
}

const ADMIN_DOMAINS: NavDomain[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    items: [
      { label: "Overview", href: "/admin", icon: LayoutDashboard },
      { label: "Incidents", href: "/admin/incidents", icon: AlertTriangle },
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
      { label: "Reports", href: "/admin/reports", icon: FileText },
    ],
  },
  {
    id: "orders-commerce",
    label: "Orders & Commerce",
    items: [
      { label: "Browse Orders", href: "/admin/orders", icon: Package, badge: "12" },
      { label: "Create Order", href: "/admin/orders/create", icon: PlusCircle },
      { label: "New Order", href: "/admin/orders/new", icon: ShoppingCart },
      { label: "Order Detail", href: "/admin/orders/[id]", icon: FileText, hidden: true },
      { label: "Cancellation Requests", href: "/admin/orders/cancellations", icon: AlertTriangle, badge: "Review" },
      { label: "Abandoned Checkout", href: "/admin/orders/abandoned-checkouts", icon: ShoppingCart },
      { label: "Fulfillment Queue", href: "/admin/fulfillment", icon: FolderKanban, badge: "5" },
      { label: "Checkout Settings", href: "/admin/checkout", icon: CreditCard },
      { label: "Transactions", href: "/admin/transactions", icon: Receipt },
    ],
  },
  {
    id: "products-catalog",
    label: "Products & Catalog",
    items: [
      { label: "Products", href: "/admin/products", icon: Package },
      { label: "Create Product", href: "/admin/products/create", icon: PlusCircle },
      { label: "Product Detail", href: "/admin/products/[id]", icon: FileText, hidden: true },
      { label: "Categories", href: "/admin/products/categories", icon: FolderTree },
      { label: "Requirements", href: "/admin/products/requirements", icon: CheckSquare },
      { label: "Add-ons", href: "/admin/products/addons", icon: Sparkles },
      { label: "Services", href: "/admin/services", icon: Layers },
      { label: "Service Transfers", href: "/admin/services/transfers", icon: ArrowUpRight },
      { label: "Up/Down Grades", href: "/admin/services/updowngrades", icon: ArrowUpCircle },
      { label: "Pricing & Plans", href: "/admin/pricing", icon: Tag },
      { label: "Blog", href: "/admin/blog", icon: FileText },
      { label: "Pages", href: "/admin/pages", icon: FileText },
      { label: "Navigation", href: "/admin/navigation", icon: LayoutDashboard },
      { label: "Media", href: "/admin/media", icon: Image },
      { label: "Knowledge Base", href: "/admin/kb", icon: BookOpen },
    ],
  },
  {
    id: "customers-support",
    label: "Customers & Support",
    items: [
      { label: "All Customers", href: "/admin/customers", icon: Users },
      { label: "Registered Users", href: "/admin/customers/registered", icon: UserCheck },
      { label: "Customer Detail", href: "/admin/customers/registered/[id]", icon: User, hidden: true },
      { label: "Staff Users", href: "/admin/customers/users", icon: Users },
      { label: "Leads", href: "/admin/customers/leads", icon: Target },
      { label: "Partners & Resellers", href: "/admin/customers/partners", icon: Handshake },
      { label: "GDPR Requests", href: "/admin/customers/gdpr", icon: Shield },
      { label: "KYC Verification", href: "/admin/customers/kyc", icon: UserCheck },
      { label: "Customer Inbox", href: "/admin/inbox", icon: Mail, badge: "New" },
      { label: "Support Center", href: "/admin/support", icon: HeadphonesIcon },
      { label: "Support Inbox", href: "/admin/support/inbox", icon: Mail },
      { label: "Tickets", href: "/admin/support/tickets", icon: Ticket, badge: "4" },
      { label: "Replies", href: "/admin/support/replies", icon: MessageSquare },
      { label: "Canned Responses", href: "/admin/support/canned", icon: MessageSquare },
      { label: "Custom Fields", href: "/admin/support/fields", icon: Sliders },
      { label: "Statuses", href: "/admin/support/statuses", icon: Flag },
      { label: "Notifications", href: "/admin/support/notifications", icon: Bell },
      { label: "Bulk Notifications", href: "/admin/support/bulk-notifications", icon: Megaphone },
      { label: "Knowledge Base", href: "/admin/support/kb", icon: BookOpen },
      { label: "Affiliates", href: "/admin/affiliates", icon: Users, badge: "Live" },
      { label: "Announcements", href: "/admin/announcements", icon: Bell },
      { label: "Workspaces", href: "/admin/workspaces", icon: Layers },
      { label: "Workspace Manager", href: "/admin/workspace-manager", icon: Settings },
    ],
  },
  {
    id: "billing-finance",
    label: "Billing & Finance",
    items: [
      { label: "Invoices & Payments", href: "/admin/billing", icon: Receipt },
      { label: "New Invoice", href: "/admin/billing/invoices/new", icon: PlusCircle },
      { label: "Invoices", href: "/admin/billing/invoices", icon: Receipt },
      { label: "Subscriptions", href: "/admin/billing/subscriptions", icon: Repeat },
      { label: "Cash Management", href: "/admin/billing/cash", icon: DollarSign },
      { label: "Coupons & Promos", href: "/admin/coupons", icon: CreditCard },
      { label: "Discounts", href: "/admin/discounts", icon: Percent },
      { label: "Wallet & Payouts", href: "/admin/wallet", icon: Wallet },
      { label: "Payments", href: "/admin/payments", icon: CreditCard },
      { label: "Payment Transactions", href: "/admin/payments/transactions", icon: Receipt },
      { label: "Payment Links", href: "/admin/payments/payment-links", icon: LinkIcon },
      { label: "Payment Gateways", href: "/admin/payment-gateways", icon: CreditCard },
    ],
  },
  {
    id: "smm",
    label: "SMM Panel",
    items: [
      { label: "SMM Dashboard", href: "/admin/smm", icon: BarChart3 },
      { label: "Orders Queue", href: "/admin/smm/orders", icon: Package, badge: "Live" },
      { label: "Service Manager", href: "/admin/smm/services", icon: Layers },
      { label: "Categories", href: "/admin/smm/categories", icon: Tag },
      { label: "Providers & APIs", href: "/admin/smm/providers", icon: Server },
      { label: "Import Services", href: "/admin/smm/import", icon: ArrowUpRight },
    ],
  },
  {
    id: "seo-growth",
    label: "SEO & Growth",
    items: [
      { label: "SEO Overview", href: "/admin/seo", icon: BarChart3 },
      { label: "Keyword Intelligence", href: "/admin/seo/keywords", icon: Search },
      { label: "AI Visibility", href: "/admin/seo/ai-visibility", icon: Sparkles },
      { label: "Site Audits", href: "/admin/seo/audits", icon: Globe },
      { label: "Content & AI Tools", href: "/admin/seo/tools", icon: Bot },
      { label: "SEO API", href: "/admin/seo/api", icon: Database },
      { label: "Data Sources", href: "/admin/seo/data-sources", icon: Database },
      { label: "SEO Health", href: "/admin/seo/health", icon: Activity },
      { label: "Limits", href: "/admin/seo/limits", icon: Shield },
      { label: "Operations", href: "/admin/seo/operations", icon: Workflow },
    ],
  },
  {
    id: "team-governance",
    label: "Team & Governance",
    items: [
      { label: "Team & Roles", href: "/admin/team", icon: ShieldCheck },
      { label: "Staff", href: "/admin/staff", icon: Users },
      { label: "Staff Roles", href: "/admin/staff/roles", icon: Shield },
      { label: "Hiring", href: "/admin/staff/hiring", icon: UserPlus },
      { label: "Users", href: "/admin/users", icon: Users },
      { label: "Roles", href: "/admin/roles", icon: Shield },
      { label: "Departments", href: "/admin/departments", icon: Building },
      { label: "Audit Logs", href: "/admin/audit-logs", icon: FileText },
      { label: "Security & SSO", href: "/admin/security", icon: Lock },
      { label: "API Keys & Webhooks", href: "/admin/api-keys", icon: Webhook },
      { label: "System Logs", href: "/admin/logs", icon: FileText },
    ],
  },
  {
    id: "settings-integrations",
    label: "Settings & Integrations",
    items: [
      { label: "Platform Settings", href: "/admin/settings", icon: Settings },
      { label: "General", href: "/admin/settings/general", icon: Settings },
      { label: "Billing", href: "/admin/settings/billing", icon: CreditCard },
      { label: "Invoicing", href: "/admin/settings/invoicing", icon: Receipt },
      { label: "Localization", href: "/admin/settings/localization", icon: Globe },
      { label: "Notifications", href: "/admin/settings/notifications", icon: Bell },
      { label: "Security", href: "/admin/settings/security", icon: Shield },
      { label: "Authentication", href: "/admin/settings/auth", icon: KeyRound },
      { label: "SEO", href: "/admin/settings/seo", icon: Search },
      { label: "Support", href: "/admin/settings/support", icon: HeadphonesIcon },
      { label: "Compliance", href: "/admin/settings/compliance", icon: Shield },
      { label: "Developer", href: "/admin/settings/developer", icon: Database },
      { label: "Integration Hub", href: "/admin/integrations", icon: Layers },
      { label: "Integration Detail", href: "/admin/integrations/[id]", icon: Settings, hidden: true },
      { label: "DataForSEO", href: "/admin/integrations/dataforseo", icon: Search },
      { label: "Stripe", href: "/admin/integrations/stripe", icon: CreditCard },
    ],
  },
  {
    id: "automation-maintenance",
    label: "Automation & Maintenance",
    items: [
      { label: "Workflows & Rules", href: "/admin/automations", icon: Workflow },
      { label: "Scheduled Jobs", href: "/admin/cron", icon: KeyRound },
      { label: "Queues", href: "/admin/queues", icon: Layers },
      { label: "System Health", href: "/admin/health", icon: Activity },
      { label: "Maintenance", href: "/admin/maintenance", icon: Wrench },
      { label: "Backups & Recovery", href: "/admin/maintenance/backups", icon: HardDrive },
      { label: "System Updates", href: "/admin/maintenance/updates", icon: ArrowUpCircle, badge: "OTA" },
      { label: "AI Copilot", href: "/admin/ai/copilot", icon: Bot },
    ],
  },
];

export interface AdminSidebarProps {
  mobile?: boolean;
  onNavigate?: () => void;
}

export function AdminSidebar({ mobile = false, onNavigate }: AdminSidebarProps) {
  const pathname = usePathname() || "/admin";

  const isItemActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const [openDomains, setOpenDomains] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const domain of ADMIN_DOMAINS) {
      const hasActive = domain.items.some((item) => !item.hidden && isItemActive(item.href));
      initial[domain.id] =
        hasActive || domain.id === "dashboard" || domain.id === "orders-commerce";
    }
    return initial;
  });

  useEffect(() => {
    setOpenDomains((prev) => {
      const next = { ...prev };
      for (const domain of ADMIN_DOMAINS) {
        if (domain.items.some((item) => !item.hidden && isItemActive(item.href))) {
          next[domain.id] = true;
        }
      }
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const toggleDomain = (id: string) => {
    setOpenDomains((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside
      className={
        mobile
          ? "flex h-full w-full flex-col bg-[var(--sidebar)] text-[var(--sidebar-foreground)] p-3"
          : "workspace-rail text-[var(--sidebar-foreground)]"
      }
      aria-label="Admin Navigation"
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between gap-2 px-2 py-1.5 mb-2">
        <Link
          href="/admin"
          onClick={onNavigate}
          className="flex items-center gap-2.5 min-w-0 no-underline text-inherit"
        >
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white shadow-xs"
            style={{ background: "var(--brand-gradient)" }}
          >
            W
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[13px] font-semibold text-[var(--foreground)]">
              WebServicers
            </div>
            <div className="flex items-center gap-1.5">
              <span className="cpki-badge-sm bg-[var(--accent)] text-[var(--primary-text)] border border-[var(--border)]">
                Admin HQ
              </span>
            </div>
          </div>
        </Link>
        <span
          className="hidden xl:inline-flex items-center gap-1 text-[10px] font-medium text-[var(--muted-foreground)]"
          title="Production Workspace"
        >
          <Activity className="h-3 w-3 text-[var(--success)]" />
          Live
        </span>
      </div>

      {/* 10-Domain Collapsible Navigation */}
      <nav className="flex-1 overflow-y-auto pr-0.5 space-y-1.5">
        {ADMIN_DOMAINS.map((domain) => {
          const visibleItems = domain.items.filter((item) => !item.hidden);
          const isOpen = !!openDomains[domain.id];
          const domainActive = visibleItems.some((item) => isItemActive(item.href));

          return (
            <div key={domain.id} className="space-y-0.5">
              <button
                type="button"
                onClick={() => toggleDomain(domain.id)}
                aria-expanded={isOpen}
                className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                  domainActive
                    ? "text-[var(--foreground)]"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                <span className="truncate">{domain.label}</span>
                {isOpen ? (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
                )}
              </button>

              {isOpen && (
                <ul className="space-y-0.5 pl-0.5">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const active = isItemActive(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          className={`flex items-center justify-between gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-[12.5px] font-medium transition-colors no-underline ${
                            active
                              ? "bg-[var(--sidebar-accent)] text-[var(--sidebar-accent-foreground)] shadow-[var(--shadow-xs)] border border-[var(--border)]"
                              : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]/60 hover:text-[var(--foreground)] border border-transparent"
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Icon
                              className={`h-3.5 w-3.5 shrink-0 ${
                                active ? "text-[var(--primary-text)]" : "opacity-75"
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.badge && (
                            <span className="cpki-badge bg-[var(--accent)] text-[var(--primary-text)]">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Links */}
      <div className="mt-2 pt-2 border-t border-[var(--sidebar-border)] space-y-1">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)] hover:text-[var(--foreground)] transition-colors no-underline"
        >
          <span className="flex items-center gap-2">
            <Globe className="h-3.5 w-3.5 opacity-80" />
            User Dashboard
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
        </Link>

        <Link
          href="/admin/profile"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-[var(--radius-control)] px-2 py-1.5 hover:bg-[var(--sidebar-accent)] transition-colors no-underline"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-[11px] font-semibold text-[var(--primary-foreground)]">
            AD
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[12px] font-semibold text-[var(--foreground)]">
              Admin Console
            </div>
            <div className="truncate text-[10.5px] text-[var(--muted-foreground)]">
              ops@webservicers.io
            </div>
          </div>
        </Link>
      </div>
    </aside>
  );
}

export default AdminSidebar;