"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CreditCard,
  Globe,
  LayoutDashboard,
  LayoutGrid,
  ListOrdered,
  Receipt,
  HeadphonesIcon,
  User,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Account",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Profile", href: "/dashboard/profile", icon: User },
    ],
  },
  {
    label: "Orders",
    items: [{ label: "All Orders", href: "/dashboard/orders", icon: ListOrdered }],
  },
  {
    label: "Billing",
    items: [
      { label: "Invoices", href: "/dashboard/invoices", icon: Receipt },
      { label: "Balance", href: "/dashboard/balance", icon: CreditCard },
    ],
  },
  {
    label: "Support",
    items: [{ label: "Tickets", href: "/dashboard/support", icon: HeadphonesIcon }],
  },
];

export interface DashboardSidebarProps {
  mobile?: boolean;
  onNavigate?: () => void;
  balance?: string;
  role?: string;
}

export function DashboardSidebar({ mobile = false, onNavigate, balance = "$0.00", role }: DashboardSidebarProps) {
  const pathname = usePathname() || "/dashboard";
  const isAdmin = role === "ADMIN" || role === "STAFF";

  const isItemActive = (href: string) => {
    if (href === "/dashboard") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderLink = (item: NavItem) => {
    const Icon = item.icon;
    const active = isItemActive(item.href);
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={onNavigate}
          className={`flex items-center gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-[12.5px] font-medium transition-colors no-underline ${
            active
              ? "bg-[var(--sidebar-accent)] text-[var(--sidebar-accent-foreground)] shadow-[var(--shadow-xs)] border border-[var(--border)]"
              : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]/60 hover:text-[var(--foreground)] border border-transparent"
          }`}
        >
          <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? "text-[var(--primary-text)]" : "opacity-75"}`} />
          <span className="truncate">{item.label}</span>
        </Link>
      </li>
    );
  };

  return (
    <aside
      className={
        mobile
          ? "flex h-full w-full flex-col bg-[var(--sidebar)] text-[var(--sidebar-foreground)] p-3"
          : "workspace-rail text-[var(--sidebar-foreground)]"
      }
      aria-label="Customer Portal Navigation"
    >
      <div className="flex items-center justify-between gap-2 px-2 py-1.5 mb-2">
        <Link href="/dashboard" onClick={onNavigate} className="flex items-center gap-2.5 min-w-0 no-underline text-inherit">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white shadow-xs"
            style={{ background: "var(--brand-gradient)" }}
          >
            W
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[13px] font-semibold text-[var(--foreground)]">WebServicers</div>
            <span className="cpki-badge-sm bg-[var(--accent)] text-[var(--primary-text)] border border-[var(--border)]">
              Customer Portal
            </span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto pr-0.5 space-y-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="space-y-0.5">
            <div className="px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              {group.label}
            </div>
            <ul className="space-y-0.5">{group.items.map(renderLink)}</ul>
          </div>
        ))}
      </nav>

      <div className="mt-2 pt-2 border-t border-[var(--sidebar-border)] px-2 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1.5">
            <CreditCard className="h-3 w-3 text-[var(--primary-text)]" />
            Balance
          </span>
          <span className="font-mono font-semibold text-[var(--foreground)] tabular-nums">{balance}</span>
        </div>
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-[var(--radius-control)] px-1.5 py-1.5 text-[12px] font-medium text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)] hover:text-[var(--foreground)] transition-colors no-underline"
        >
          <Globe className="h-3.5 w-3.5 opacity-80" />
          Back to website
        </Link>
        {isAdmin ? (
          <Link
            href="/admin"
            onClick={onNavigate}
            className="flex items-center gap-2 rounded-[var(--radius-control)] px-1.5 py-1.5 text-[12px] font-medium text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)] hover:text-[var(--foreground)] transition-colors no-underline"
          >
            <LayoutGrid className="h-3.5 w-3.5 opacity-80" />
            Admin Console
          </Link>
        ) : null}
      </div>
    </aside>
  );
}

export default DashboardSidebar;