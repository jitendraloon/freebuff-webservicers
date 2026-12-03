import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMarketingUser } from "@/server/marketing/data";
import { LoginForm } from "./_components/LoginForm";

export const metadata: Metadata = {
  title: "Sign in — WebServicers",
  description: "Securely sign in to your WebServicers client dashboard with SSO.",
};

export const dynamic = "force-dynamic";

function safeNext(value: string | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; reset?: string }>;
}) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const user = await getMarketingUser();
  if (user) {
    redirect(next ?? (user.role === "ADMIN" || user.role === "STAFF" ? "/admin" : "/dashboard"));
  }

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20">
      <LoginForm next={next} error={params.error ?? null} reset={params.reset === "success"} />
    </section>
  );
}