import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/server/admin/auth";
import { listKnowledgeBase } from "@/server/admin/data";
import { KnowledgeBaseManager } from "./_components/KnowledgeBaseManager";

export const dynamic = "force-dynamic";

export default async function AdminKnowledgeBasePage() {
  await requireAdmin();
  const articles = await listKnowledgeBase();
  return (
    <div className="space-y-6">
      <PageHeader title="Knowledge Base" subtitle="Publish help articles for your customers." />
      <KnowledgeBaseManager articles={articles} />
    </div>
  );
}