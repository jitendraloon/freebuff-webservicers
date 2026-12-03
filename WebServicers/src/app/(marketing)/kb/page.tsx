import type { Metadata } from "next";
import { listPublishedKbGrouped } from "@/server/marketing/data";
import { KbExplorer } from "./_components/KbExplorer";

export const metadata: Metadata = {
  title: "Knowledge Base & Docs — WebServicers",
  description: "Explore tutorials, guides, and help articles for WebServicers platforms and tools.",
};

export const dynamic = "force-dynamic";

export default async function MarketingKbPage() {
  const groups = await listPublishedKbGrouped();
  return <KbExplorer groups={groups} />;
}