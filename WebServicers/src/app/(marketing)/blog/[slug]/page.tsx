import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Clock } from "lucide-react";
import { formatDate } from "@/lib/formatters";
import { getPostBySlug } from "@/server/marketing/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Article not found — WebServicers" };
  return { title: `${post.title} — WebServicers`, description: post.excerpt ?? undefined };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16">
      <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)]">
        <ArrowLeft className="h-4 w-4" /> All Articles
      </Link>

      <div className="mt-6 space-y-4">
        {post.category ? <span className="rounded-full bg-[var(--ws-brand-lilac-soft)] px-3 py-1 text-xs font-semibold text-[var(--ws-brand-lilac-deep)]">{post.category}</span> : null}
        <h1 className="display-title text-3xl sm:text-4xl text-[var(--ws-text-primary)]">{post.title}</h1>
        {post.excerpt ? <p className="text-lg text-[var(--ws-text-secondary)] leading-relaxed">{post.excerpt}</p> : null}
        <div className="flex items-center gap-3 text-xs text-[var(--ws-text-secondary)]">
          <span className="font-semibold text-[var(--ws-text-primary)]">{post.authorName ?? "WebServicers"}</span>
          {post.publishedAt ? (
            <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{formatDate(post.publishedAt)}</span>
          ) : null}
        </div>
      </div>

      {post.featuredImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.featuredImage} alt={post.title} className="mt-8 w-full rounded-2xl border border-[var(--ws-border-color)]" />
      ) : null}

      <div className="surface-card rounded-3xl p-6 sm:p-8 mt-8 prose-sm leading-relaxed text-[var(--ws-text-primary)]" dangerouslySetInnerHTML={{ __html: post.bodyHtml }} />
    </article>
  );
}