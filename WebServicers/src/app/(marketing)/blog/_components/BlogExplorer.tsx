"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Search } from "lucide-react";
import { formatDate } from "@/lib/formatters";
import type { BlogCardView } from "@/server/marketing/data";

export function BlogExplorer({
  posts,
  categories,
}: {
  posts: BlogCardView[];
  categories: string[];
}) {
  const [category, setCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const matchesCat = category === "All" || p.category === category;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.excerpt ?? "").toLowerCase().includes(q) ||
        (p.category ?? "").toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [posts, category, query]);

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20 space-y-10">
      <div className="max-w-3xl space-y-4">
        <span className="font-mono-label text-[var(--ws-brand-lilac-deep)]">Growth Playbooks &amp; Insights</span>
        <h1 className="display-title text-4xl sm:text-5xl text-[var(--ws-text-primary)]">
          The WebServicers <span className="hero-emphasis">Marketing Journal</span>
        </h1>
        <p className="text-base sm:text-lg text-[var(--ws-text-secondary)]">
          Field-tested playbooks on technical SEO, paid search ROAS, conversion design, and full-funnel attribution from our practitioners.
        </p>
      </div>

      {categories.length > 0 ? (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {["All", ...categories].map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? "border-[var(--ws-brand-lilac-deep)] bg-[var(--ws-foreground)] text-white"
                      : "border-[var(--ws-border-color)] bg-white text-[var(--ws-text-secondary)] hover:border-[var(--ws-brand-lilac)] hover:text-[var(--ws-text-primary)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <div className="relative w-full md:w-72">
            <Search className="h-4 w-4 text-[var(--ws-text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search playbooks..."
              className="w-full rounded-full border border-[var(--ws-border-color)] bg-white pl-10 pr-4 py-2 text-sm text-[var(--ws-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ws-brand-lilac-deep)]/30"
            />
          </div>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-12 text-center space-y-3">
          <BookOpen className="h-8 w-8 text-[var(--ws-brand-lilac-deep)] mx-auto" />
          <h2 className="text-lg font-semibold text-[var(--ws-text-primary)]">
            {posts.length === 0 ? "No articles published yet" : "No matching playbooks found"}
          </h2>
          <p className="text-sm text-[var(--ws-text-secondary)]">
            {posts.length === 0 ? "Blog posts published in the admin panel will appear here." : "Try clearing your search filter or switching to All categories."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <article key={p.id} className="surface-card rounded-2xl p-6 flex flex-col justify-between transition-all">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  {p.category ? <span className="rounded-full bg-[var(--ws-brand-lilac-soft)] px-3 py-1 font-semibold text-[var(--ws-brand-lilac-deep)]">{p.category}</span> : <span />}
                  {p.publishedAt ? (
                    <span className="inline-flex items-center gap-1 text-[var(--ws-text-secondary)]">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDate(p.publishedAt)}
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-4 text-lg font-semibold text-[var(--ws-text-primary)] leading-snug">
                  <Link href={`/blog/${p.slug}`} className="hover:text-[var(--ws-brand-lilac-deep)] transition-colors">{p.title}</Link>
                </h2>
                {p.excerpt ? <p className="mt-2.5 text-sm text-[var(--ws-text-secondary)] leading-relaxed line-clamp-3">{p.excerpt}</p> : null}
              </div>
              <div className="mt-6 pt-4 border-t border-[var(--ws-border-color)] flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[var(--ws-text-primary)]">{p.authorName ?? "WebServicers"}</p>
                  {p.publishedAt ? <p className="text-[11px] text-[var(--ws-text-secondary)]">{formatDate(p.publishedAt)}</p> : null}
                </div>
                <Link href={`/blog/${p.slug}`} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ws-brand-lilac-deep)] hover:underline">
                  Read <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}