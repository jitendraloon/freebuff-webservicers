"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { AdminSidebar } from "./AdminSidebar";
import {
  AdminTopbar,
  type AdminNotification,
  type CurrencyCode,
  type LanguageCode,
  type ThemeMode,
} from "./AdminTopbar";

interface CommandEntry {
  id: string;
  label: string;
  group: string;
  href: string;
}

const ADMIN_COMMANDS: CommandEntry[] = [
  { id: "overview", label: "Operations Overview", group: "Operate", href: "/admin" },
  { id: "orders", label: "Browse Orders", group: "Orders", href: "/admin/orders" },
  { id: "new-order", label: "Create Order", group: "Orders", href: "/admin/orders/new" },
  { id: "products", label: "Products", group: "Catalog", href: "/admin/products" },
  { id: "new-product", label: "Create Product", group: "Catalog", href: "/admin/products/new" },
  { id: "categories", label: "Product Categories", group: "Catalog", href: "/admin/products/categories" },
  { id: "requirements", label: "Product Requirements", group: "Catalog", href: "/admin/products/requirements" },
  { id: "addons", label: "Product Add-ons", group: "Catalog", href: "/admin/products/addons" },
  { id: "billing", label: "Invoices & Payments", group: "Commerce", href: "/admin/billing" },
  { id: "coupons", label: "Coupons & Promotions", group: "Commerce", href: "/admin/coupons" },
  { id: "customers", label: "Manage Customers", group: "Clients", href: "/admin/customers" },
  { id: "users", label: "Registered Users", group: "Clients", href: "/admin/users" },
  { id: "support", label: "Support Inbox", group: "Support", href: "/admin/support" },
  { id: "replies", label: "Predefined Responses", group: "Support", href: "/admin/support/replies" },
  { id: "fields", label: "Custom Fields", group: "Support", href: "/admin/support/fields" },
  { id: "statuses", label: "Custom Statuses", group: "Support", href: "/admin/support/statuses" },
  { id: "notifications", label: "Notifications", group: "Support", href: "/admin/support/notifications" },
  { id: "kb", label: "Knowledge Base", group: "Support", href: "/admin/kb" },
  { id: "integrations", label: "Integration Hub", group: "Governance", href: "/admin/integrations" },
  { id: "portal", label: "Switch to User Dashboard", group: "Navigation", href: "/dashboard" },
];

export interface AdminShellProps {
  user: { name: string; email: string };
  notifications: AdminNotification[];
  children: React.ReactNode;
}

export function AdminShell({ user, notifications, children }: AdminShellProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [language, setLanguage] = useState<LanguageCode>("EN");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [theme, setTheme] = useState<ThemeMode>("light");

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("ws_language") as LanguageCode | null;
      const savedCurr = localStorage.getItem("ws_currency") as CurrencyCode | null;
      const savedTheme = localStorage.getItem("ws_theme") as ThemeMode | null;
      if (savedLang) setLanguage(savedLang);
      if (savedCurr) setCurrency(savedCurr);
      if (savedTheme) setTheme(savedTheme);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-cpki-design", "workspace");
    return () => document.documentElement.removeAttribute("data-cpki-design");
  }, []);

  useEffect(() => {
    const apply = () => {
      const resolved = theme === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : theme;
      document.documentElement.setAttribute("data-cpki-theme", resolved);
    };
    apply();
    try {
      localStorage.setItem("ws_theme", theme);
    } catch {
      /* ignore */
    }
    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener("change", apply);
      return () => mq.removeEventListener("change", apply);
    }
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCommandOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filteredCommands = useMemo(() => {
    const q = commandQuery.trim().toLowerCase();
    if (!q) return ADMIN_COMMANDS;
    return ADMIN_COMMANDS.filter((c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q));
  }, [commandQuery]);

  const runCommand = (entry: CommandEntry) => {
    setCommandOpen(false);
    setCommandQuery("");
    router.push(entry.href);
  };

  const handleLanguage = (l: LanguageCode) => {
    setLanguage(l);
    try {
      localStorage.setItem("ws_language", l);
    } catch {
      /* ignore */
    }
  };
  const handleCurrency = (c: CurrencyCode) => {
    setCurrency(c);
    try {
      localStorage.setItem("ws_currency", c);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="app-shell--workspace">
      <AdminSidebar user={user} />

      <AdminTopbar
        user={user}
        notifications={notifications}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onOpenCommandPalette={() => setCommandOpen(true)}
        language={language}
        onLanguageChange={handleLanguage}
        currency={currency}
        onCurrencyChange={handleCurrency}
        theme={theme}
        onThemeChange={setTheme}
      />

      <main className="shell-content-surface">{children}</main>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/45 backdrop-blur-[1px]" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-[var(--sidebar)] border-r border-[var(--sidebar-border)] shadow-[var(--overlay-shadow)]">
            <button type="button" onClick={() => setMobileMenuOpen(false)} className="absolute top-3 right-3 cpki-btn cpki-btn-ghost cpki-btn-xs !px-1.5" aria-label="Close navigation menu">
              <X className="h-4 w-4" />
            </button>
            <AdminSidebar mobile user={user} onNavigate={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {commandOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
          <div className="fixed inset-0 bg-black/45 backdrop-blur-[2px]" onClick={() => setCommandOpen(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--popover)] shadow-[var(--overlay-shadow)] overflow-hidden">
            <div className="flex items-center gap-2 border-b border-[var(--border)] px-3.5 py-2.5">
              <Search className="h-4 w-4 text-[var(--muted-foreground)] shrink-0" />
              <input
                type="text"
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filteredCommands[0]) runCommand(filteredCommands[0]);
                }}
                placeholder="Jump to admin page..."
                className="w-full bg-transparent text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] outline-none"
              />
              <button type="button" onClick={() => setCommandOpen(false)} className="cpki-btn cpki-btn-ghost cpki-btn-xs !px-1.5" aria-label="Close command palette">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-1.5 space-y-0.5">
              {filteredCommands.length === 0 ? (
                <div className="px-3 py-6 text-center text-[12px] text-[var(--muted-foreground)]">No matching commands found.</div>
              ) : (
                filteredCommands.map((cmd) => (
                  <button key={cmd.id} type="button" onClick={() => runCommand(cmd)} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[12.5px] text-[var(--popover-foreground)] hover:bg-[var(--muted)] cursor-pointer">
                    <span className="flex items-center gap-2">
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                      <span className="font-medium">{cmd.label}</span>
                    </span>
                    <span className="cpki-badge-sm bg-[var(--secondary)] text-[var(--muted-foreground)]">{cmd.group}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminShell;