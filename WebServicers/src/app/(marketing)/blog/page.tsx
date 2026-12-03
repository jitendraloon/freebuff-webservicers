import type { Metadata } from "next";
import { listPublishedPosts, listBlogCategories } from "@/server/marketing/data";
import { BlogExplorer } from "./_components/BlogExplorer";

export const metadata: Metadata = {
  title: "Marketing Journal — WebServicers",
  description: "Field-tested playbooks on technical SEO, paid search ROAS, conversion design, and attribution.",
};

export const dynamic = "force-dynamic";

export default async function MarketingBlogPage() {
  const [posts, categories] = await Promise.all([listPublishedPosts(), listBlogCategories()]);
  return <BlogExplorer posts={posts} categories={categories} />;
}