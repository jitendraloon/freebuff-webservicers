"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Globe,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Search,
  Sun,
  User,
} from "lucide-react";

export type ThemeMode = "light" | "dark" | "system";
export type LanguageCode = "EN" | "DE" | "ES" | "FR";
export type CurrencyCode = "USD" | "EUR" | "GBP" | "INR" | "AUD" | "CAD";

const LANGUAGES: LanguageCode[] = ["EN", "DE", "ES", "FR"];
const CURRENCIES: CurrencyCode[] = ["USD", "EUR", "GBP", "INR", "AUD", "CAD"];

const ROUTE_TITLES: Record<string, string> = {
  "/admin": "Operations Overview",
  "/admin/orders": "Browse Orders",
  "/admin/orders/new": "Create Order",
  "/admin/products": "Products",
  "/admin/products/new": "Create Product",
  "/admin/products/categories": "Product Categories",
  "/admin/products/requirements": "Product Requirements",
  "/admin/products/addons": "Product Add-ons",
  "/admin/billing": "Invoices & Payments",
  "/admin/coupons": "Coupons & Promotions",
  "/admin/customers": "Manage Customers",
  "/admin/users": "Registered Users",
  "/admin/support": "Support Inbox",
  "/admin/support/replies": "Predefined Responses",
  "/admin/support/fields": "Custom Fields",
  "/admin/support/statuses": "Custom Statuses",
  "/admin/support/notifications": "Notifications",
  "/admin/kb": "Knowledge Base",
  "/admin/integrations": "Integration Hub",
};

function resolvePageTitle(pathname: string): string {
  if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
  const segments = pathname.split("/").filter(Boolean);
  const last = segments[segments.length - 1] || "Overview";
  return last.split("-").map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(" ");
}

export interface AdminNotification {
  id: string;
  title: string;
  body: string;
  href?: string | null;
  read: boolean;
  createdAt: string;
}

export interface AdminTopbarProps {
  user: { name: string; email: string };
  notifications: AdminNotification[];
  onOpenMobileMenu?: () => void;
  onOpenCommandPalette?: () => void;
  language: LanguageCode;
  onLanguageChange: (l: LanguageCode) => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  theme: ThemeMode;
  onThemeChange: (t: ThemeMode) => void;
}

export function AdminTopbar({
  user,
  notifications,
  onOpenMobileMenu,
  onOpenCommandPalette,
  language,
  onLanguageChange,
  currency,
  onCurrencyChange,
  theme,
  onThemeChange,
}: AdminTopbarProps) {
  const pathname = usePathname() || "/admin";
  const pageTitle = resolvePageTitle(pathname);
  const [openMenu, setOpenMenu] = useState<null | "lang" | "currency" | "theme" | "notifications" | "account">(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const ThemeIcon = theme === "dark" ? Moon : theme === "system" ? Monitor : Sun;
  const initials = user.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header ref={containerRef} className="shell-topbar">
      <div className="flex items-center gap-2.5 min-w-0">
        <button type="button" onClick={onOpenMobileMenu} className="lg:hidden cpki-btn cpki-btn-ghost cpki-btn-xs !px-1.5" aria-label="Open navigation menu">
          <Menu className="h-4 w-4" />
        </button>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] min-w-0">
          <Link href="/admin" className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] font-medium no-underline shrink-0">
            Admin HQ
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[var(--muted-foreground)] shrink-0" />
          <span className="font-semibold text-[var(--foreground)] truncate">{pageTitle}</span>
        </nav>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button type="button" onClick={onOpenCommandPalette} className="cpki-btn cpki-btn-outline cpki-btn-xs gap-1.5" title="Command Palette (⌘K)">
          <Search className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden md:inline-block rounded bg-[var(--muted)] px-1 py-0.5 text-[9.5px] font-mono text-[var(--muted-foreground)] border border-[var(--border)]">⌘K</kbd>
        </button>

        <div className="relative">
          <button type="button" onClick={() => setOpenMenu(openMenu === "lang" ? null : "lang")} className="cpki-btn cpki-btn-ghost cpki-btn-xs gap-1" aria-label="Select language">
            <Globe className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{language}</span>
            <ChevronDown className="h-3 w-3 opacity-60" />
          </button>
          {openMenu === "lang" && (
            <div className="absolute right-0 mt-1.5 w-28 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--popover)] p-1 shadow-[var(--overlay-shadow)] z-50">
              {LANGUAGES.map((l) => (
                <button key={l} type="button" onClick={() => { onLanguageChange(l); setOpenMenu(null); }} className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[12px] text-[var(--popover-foreground)] hover:bg-[var(--muted)] cursor-pointer">
                  <span>{l}</span>
                  {language === l && <Check className="h-3.5 w-3.5 text-[var(--primary-text)]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button type="button" onClick={() => setOpenMenu(openMenu === "currency" ? null : "currency")} className="cpki-btn cpki-btn-ghost cpki-btn-xs gap-1" aria-label="Select currency">
            <span className="font-mono text-[11px]">{currency}</span>
            <ChevronDown className="h-3 w-3 opacity-60" />
          </button>
          {openMenu === "currency" && (
            <div className="absolute right-0 mt-1.5 w-28 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--popover)] p-1 shadow-[var(--overlay-shadow)] z-50">
              {CURRENCIES.map((c) => (
                <button key={c} type="button" onClick={() => { onCurrencyChange(c); setOpenMenu(null); }} className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[12px] font-mono text-[var(--popover-foreground)] hover:bg-[var(--muted)] cursor-pointer">
                  <span>{c}</span>
                  {currency === c && <Check className="h-3.5 w-3.5 text-[var(--primary-text)]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button type="button" onClick={() => setOpenMenu(openMenu === "theme" ? null : "theme")} className="cpki-btn cpki-btn-ghost cpki-btn-xs !px-2" aria-label="Switch theme">
            <ThemeIcon className="h-3.5 w-3.5" />
          </button>
          {openMenu === "theme" && (
            <div className="absolute right-0 mt-1.5 w-32 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--popover)] p-1 shadow-[var(--overlay-shadow)] z-50">
              {([{ id: "light", label: "Light", icon: Sun }, { id: "dark", label: "Dark", icon: Moon }, { id: "system", label: "System", icon: Monitor }] as const).map((opt) => {
                const Icon = opt.icon;
                return (
                  <button key={opt.id} type="button" onClick={() => { onThemeChange(opt.id); setOpenMenu(null); }} className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[12px] text-[var(--popover-foreground)] hover:bg-[var(--muted)] cursor-pointer">
                    <span className="flex items-center gap-2"><Icon className="h-3.5 w-3.5" />{opt.label}</span>
                    {theme === opt.id && <Check className="h-3.5 w-3.5 text-[var(--primary-text)]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="relative">
          <button type="button" onClick={() => setOpenMenu(openMenu === "notifications" ? null : "notifications")} className="relative cpki-btn cpki-btn-ghost cpki-btn-xs !px-2" aria-label="Notifications">
            <Bell className="h-3.5 w-3.5" />
            {unreadCount > 0 && <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-[var(--destructive)]" />}
          </button>
          {openMenu === "notifications" && (
            <div className="absolute right-0 mt-1.5 w-72 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--popover)] p-2 shadow-[var(--overlay-shadow)] z-50">
              <div className="flex items-center justify-between px-2 py-1 border-b border-[var(--border)] mb-1">
                <span className="text-[12px] font-semibold text-[var(--foreground)]">Admin Alerts</span>
                <span className="text-[11px] text-[var(--muted-foreground)]">{unreadCount} unread</span>
              </div>
              <div className="space-y-1 text-[12px] max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-2 py-6 text-center text-[var(--muted-foreground)]">No notifications</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className="rounded-md p-2 hover:bg-[var(--muted)]">
                      <div className="font-medium text-[var(--foreground)]">{n.title}</div>
                      <div className="text-[11px] text-[var(--muted-foreground)]">{n.body}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button type="button" onClick={() => setOpenMenu(openMenu === "account" ? null : "account")} className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] pl-1 pr-2 py-0.5 hover:bg-[var(--muted)] transition-colors cursor-pointer" aria-label="Account menu">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--primary)] text-[10px] font-semibold text-[var(--primary-foreground)]">{initials || "AD"}</span>
            <ChevronDown className="h-3 w-3 text-[var(--muted-foreground)]" />
          </button>
          {openMenu === "account" && (
            <div className="absolute right-0 mt-1.5 w-56 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--popover)] p-1 shadow-[var(--overlay-shadow)] z-50">
              <div className="px-2.5 py-1.5 border-b border-[var(--border)] mb-1">
                <div className="text-[12px] font-semibold text-[var(--foreground)]">{user.name}</div>
                <div className="text-[11px] text-[var(--muted-foreground)] truncate">{user.email}</div>
              </div>
              <Link href="/dashboard" className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[12px] text-[var(--popover-foreground)] hover:bg-[var(--muted)] no-underline">
                <User className="h-3.5 w-3.5" />User Dashboard
              </Link>
              <button
                type="button"
                onClick={async () => {
                  setOpenMenu(null);
                  const { apiFetch } = await import("@/lib/http");
                  try {
                    await apiFetch("/api/auth/logout", { method: "POST" });
                  } catch {
                    /* ignore */
                  }
                  window.location.href = "/login";
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-[12px] text-[var(--destructive)] hover:bg-[var(--danger-subtle)] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default AdminTopbar;