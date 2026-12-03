import type { Metadata } from "next";
import { ForgotPasswordForm } from "./_components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password — WebServicers",
  description: "Request a password reset link for your WebServicers account.",
};

export default function ForgotPasswordPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
      <ForgotPasswordForm />
    </section>
  );
}