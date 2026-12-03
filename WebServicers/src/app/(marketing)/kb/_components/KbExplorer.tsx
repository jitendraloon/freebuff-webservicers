"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, FileQuestion, Search } from "lucide-react";
import type { KbCategoryGroup } from "@/server/marketing/data";

const CATEGORY_ICON = "text-[var(--ws-brand-lilac-deep)]";

export function KbExplorer({ groups }: { groups: KbCategoryGroup[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        category: g.category,
        articles: g.articles.filter(
          (a) => a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.articles.length > 0);
  }, [groups, query]);

  const total = groups.reduce((sum, g) => sum + g.articles.length, 0);

  return (
    <div className="min-h-screen">
      <div className="border-b border-[var(--ws-border-color)] bg-white/70 backdrop-blur-md py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--ws-border-color)] bg-white px-3.5 py-1 text-xs font-semibold text-[var(--ws-brand-lilac-deep)] shadow-xs">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Help Center &amp; Documentation</span>
          </div>
          <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ws-text-primary)]">How can we help you today?</h1>
          <p className="mt-2 text-sm text-[var(--ws-text-secondary)] max-w-lg mx-auto">Search our library of {total} platform walkthroughs, technical guides, and FAQs.</p>
          <div className="mt-8 max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides, SEO metrics, billing FAQs..."
              className="w-full pl-12 pr-4 py-3.5 rounded-full border border-[var(--ws-border-color)] bg-white text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-[var(--ws-brand-lilac-deep)]"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-[var(--ws-border-color)] bg-white p-12 text-center">
            <BookOpen className="h-8 w-8 text-[var(--ws-brand-lilac-deep)] mx-auto" />
            <p className="mt-3 text-base font-medium text-[var(--ws-text-primary)]">{groups.length === 0 ? "No articles published yet" : "No matching articles"}</p>
            <p className="mt-1 text-sm text-[var(--ws-text-secondary)]">{groups.length === 0 ? "Knowledge base articles published in the admin panel will appear here." : "Try a different search term."}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filtered.map((g) => (
              <div key={g.category} className="rounded-3xl border border-[var(--ws-border-color)] bg-white p-6 sm:p-8 shadow-xs">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-50 text-[var(--ws-brand-lilac-deep)]">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-bold text-[var(--ws-text-primary)]">{g.category}</h2>
                </div>
                <ul className="space-y-3">
                  {g.articles.map((a) => (
                    <li key={a.id}>
                      <Link href={`/kb/${a.slug}`} className="group flex items-center justify-between text-xs sm:text-sm text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-lilac-deep)] py-1.5 transition-colors">
                        <span className="flex items-center gap-2">
                          <FileQuestion className={`h-4 w-4 text-zinc-400 group-hover:text-[var(--ws-brand-lilac-deep)] transition-colors ${CATEGORY_ICON}`} />
                          {a.title}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[var(--ws-brand-lilac-deep)]" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        <div className="mt-14 rounded-3xl border border-[var(--ws-border-color)] bg-white p-8 text-center sm:flex sm:items-center sm:justify-between shadow-xs">
          <div className="text-left">
            <h3 className="text-base font-bold text-[var(--ws-text-primary)]">Can&apos;t find what you&apos;re looking for?</h3>
            <p className="mt-1 text-xs text-[var(--ws-text-secondary)]">Our support specialists are available to assist you.</p>
          </div>
          <div className="mt-4 sm:mt-0 flex gap-3 shrink-0">
            <Link href="/dashboard/support" className="inline-flex items-center gap-2 rounded-xl bg-[var(--ws-foreground)] text-white px-5 py-2.5 text-xs font-semibold hover:bg-[var(--ws-brand-lilac-deep)] transition-colors">
              Open Support Ticket <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/login" className="inline-flex items-center gap-2 rounded-xl border border-[var(--ws-border-color)] bg-white px-5 py-2.5 text-xs font-semibold text-[var(--ws-text-primary)] hover:border-[var(--ws-brand-lilac)] transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}