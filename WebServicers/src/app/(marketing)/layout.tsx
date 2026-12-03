import type { Metadata } from "next";
import { Navbar, type NavService } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { getMarketingUser, listServiceProducts } from "@/server/marketing/data";

export const metadata: Metadata = {
  title: "Websites, SEO & Digital Marketing | WebServicers",
  description:
    "Build your online presence with website design, SEO, local listings and managed advertising. Explore services and plans from WebServicers.",
};

export default async function MarketingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [user, services] = await Promise.all([getMarketingUser(), listServiceProducts()]);
  const navServices: NavService[] = services.map((s) => ({
    name: s.name,
    slug: s.slug,
    categoryName: s.categoryName,
    shortDescription: s.shortDescription,
  }));

  return (
    <div className="bg-copilot-gradient min-h-screen antialiased">
      <Navbar user={user} services={navServices} />
      <main>{children}</main>
      <Footer services={navServices} />
    </div>
  );
}