"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  Bell,
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  CreditCard,
  FileText,
  Flag,
  FolderTree,
  Globe,
  HeadphonesIcon,
  Layers,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Package,
  PlusCircle,
  Receipt,
  Sliders,
  Sparkles,
  Ticket,
  UserCheck,
  Users,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  hidden?: boolean;
}

interface NavDomain {
  id: string;
  label: string;
  items: NavItem[];
}

const ADMIN_DOMAINS: NavDomain[] = [
  {
    id: "overview",
    label: "Overview",
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    id: "orders",
    label: "Orders & Fulfillment",
    items: [
      { label: "Browse Orders", href: "/admin/orders", icon: Package },
      { label: "Create Order", href: "/admin/orders/new", icon: PlusCircle },
      { label: "Order Detail", href: "/admin/orders/[id]", icon: FileText, hidden: true },
    ],
  },
  {
    id: "catalog",
    label: "Product Catalog",
    items: [
      { label: "Products", href: "/admin/products", icon: Package },
      { label: "Create Product", href: "/admin/products/new", icon: PlusCircle },
      { label: "Product Detail", href: "/admin/products/[id]", icon: FileText, hidden: true },
      { label: "Categories", href: "/admin/products/categories", icon: FolderTree },
      { label: "Requirements", href: "/admin/products/requirements", icon: CheckSquare },
      { label: "Add-ons", href: "/admin/products/addons", icon: Sparkles },
    ],
  },
  {
    id: "billing",
    label: "Commerce & Billing",
    items: [
      { label: "Invoices & Payments", href: "/admin/billing", icon: Receipt },
      { label: "Invoice Detail", href: "/admin/billing/[id]", icon: FileText, hidden: true },
      { label: "Coupons & Promos", href: "/admin/coupons", icon: CreditCard },
    ],
  },
  {
    id: "clients",
    label: "Clients",
    items: [
      { label: "Manage Customers", href: "/admin/customers", icon: Users },
      { label: "Registered Users", href: "/admin/users", icon: UserCheck },
    ],
  },
  {
    id: "support",
    label: "Support",
    items: [
      { label: "Support Inbox", href: "/admin/support", icon: HeadphonesIcon },
      { label: "Ticket Detail", href: "/admin/support/[id]", icon: Ticket, hidden: true },
      { label: "Predefined Responses", href: "/admin/support/replies", icon: MessageSquare },
      { label: "Custom Fields", href: "/admin/support/fields", icon: Sliders },
      { label: "Custom Statuses", href: "/admin/support/statuses", icon: Flag },
      { label: "Notifications", href: "/admin/support/notifications", icon: Bell },
      { label: "Knowledge Base", href: "/admin/kb", icon: BookOpen },
    ],
  },
  {
    id: "integrations",
    label: "Integrations",
    items: [{ label: "Integration Hub", href: "/admin/integrations", icon: Layers }],
  },
];

export interface AdminSidebarProps {
  mobile?: boolean;
  onNavigate?: () => void;
  user?: { name: string; email: string };
}

export function AdminSidebar({ mobile = false, onNavigate, user }: AdminSidebarProps) {
  const pathname = usePathname() || "/admin";

  const isItemActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const [openDomains, setOpenDomains] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const domain of ADMIN_DOMAINS) {
      const hasActive = domain.items.some((item) => !item.hidden && isItemActive(item.href));
      initial[domain.id] = hasActive || domain.id === "overview";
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

  const toggleDomain = (id: string) => setOpenDomains((prev) => ({ ...prev, [id]: !prev[id] }));

  const initials = (user?.name ?? "Admin")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside
      className={
        mobile
          ? "flex h-full w-full flex-col bg-[var(--sidebar)] text-[var(--sidebar-foreground)] p-3"
          : "workspace-rail text-[var(--sidebar-foreground)]"
      }
      aria-label="Admin Navigation"
    >
      <div className="flex items-center justify-between gap-2 px-2 py-1.5 mb-2">
        <Link href="/admin" onClick={onNavigate} className="flex items-center gap-2.5 min-w-0 no-underline text-inherit">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white shadow-xs"
            style={{ background: "var(--brand-gradient)" }}
          >
            W
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[13px] font-semibold text-[var(--foreground)]">WebServicers</div>
            <span className="cpki-badge-sm bg-[var(--accent)] text-[var(--primary-text)] border border-[var(--border)]">
              Admin HQ
            </span>
          </div>
        </Link>
        <span className="hidden xl:inline-flex items-center gap-1 text-[10px] font-medium text-[var(--muted-foreground)]">
          <Activity className="h-3 w-3 text-[var(--success)]" />
          Live
        </span>
      </div>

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
                  domainActive ? "text-[var(--foreground)]" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                <span className="truncate">{domain.label}</span>
                {isOpen ? <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" />}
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
                            <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? "text-[var(--primary-text)]" : "opacity-75"}`} />
                            <span className="truncate">{item.label}</span>
                          </span>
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

      <div className="mt-2 pt-2 border-t border-[var(--sidebar-border)] space-y-1">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)] hover:text-[var(--foreground)] transition-colors no-underline"
        >
          <span className="flex items-center gap-2">
            <Globe className="h-3.5 w-3.5 opacity-80" />
            View website
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
        </Link>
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
        <div className="flex items-center gap-2.5 rounded-[var(--radius-control)] px-2 py-1.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-[11px] font-semibold text-[var(--primary-foreground)]">
            {initials || "AD"}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[12px] font-semibold text-[var(--foreground)]">{user?.name ?? "Admin"}</div>
            <div className="truncate text-[10.5px] text-[var(--muted-foreground)]">{user?.email ?? ""}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default AdminSidebar;