import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, BookOpen } from "lucide-react";
import { formatDate } from "@/lib/formatters";
import { getKbArticleBySlug } from "@/server/marketing/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getKbArticleBySlug(slug);
  if (!article) return { title: "Article not found — WebServicers" };
  return { title: `${article.title} — WebServicers` };
}

export default async function KbArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getKbArticleBySlug(slug);
  if (!article) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16">
      <Link href="/kb" className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)]">
        <ArrowLeft className="h-4 w-4" /> Knowledge Base
      </Link>

      <div className="mt-6 space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ws-brand-lilac-soft)] px-3 py-1 text-xs font-semibold text-[var(--ws-brand-lilac-deep)]">
          <BookOpen className="h-3.5 w-3.5" />{article.category}
        </span>
        <h1 className="display-title text-3xl sm:text-4xl text-[var(--ws-text-primary)]">{article.title}</h1>
        <p className="text-xs text-[var(--ws-text-secondary)]">Updated {formatDate(article.updatedAt)}</p>
      </div>

      <div className="surface-card rounded-3xl p-6 sm:p-8 mt-8 leading-relaxed text-[var(--ws-text-primary)]" dangerouslySetInnerHTML={{ __html: article.bodyHtml }} />
    </div>
  );
}