"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardTopbar, type CurrencyCode, type LanguageCode, type ThemeMode, type DashboardNotification } from "./DashboardTopbar";

export interface DashboardShellProps {
  user: { name: string; email: string; role?: string };
  notifications: DashboardNotification[];
  balance: string;
  children: React.ReactNode;
}

export function DashboardShell({ user, notifications, balance, children }: DashboardShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [language, setLanguage] = useState<LanguageCode>("EN");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [theme, setTheme] = useState<ThemeMode>("light");

  useEffect(() => {
    document.documentElement.setAttribute("data-cpki-design", "workspace");
    return () => document.documentElement.removeAttribute("data-cpki-design");
  }, []);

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
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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
      <DashboardSidebar balance={balance} role={user.role} />

      <DashboardTopbar
        user={user}
        notifications={notifications}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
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
            <DashboardSidebar mobile balance={balance} role={user.role} onNavigate={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardShell;