import type { Metadata } from "next";
import { listServiceProducts, listServiceCategories } from "@/server/marketing/data";
import { ServicesExplorer } from "./_components/ServicesExplorer";

export const metadata: Metadata = {
  title: "All Services — WebServicers",
  description: "Explore website design, SEO, local listings, analytics, and managed paid growth services.",
};

export const dynamic = "force-dynamic";

export default async function MarketingServicesPage() {
  const [services, categories] = await Promise.all([listServiceProducts(), listServiceCategories()]);
  return <ServicesExplorer services={services} categories={categories} />;
}