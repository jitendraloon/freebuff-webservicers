import type { Metadata } from "next";
import { ResetPasswordForm } from "./_components/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password — WebServicers",
  description: "Set a new password for your WebServicers account.",
};

export default function ResetPasswordPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
      <ResetPasswordForm />
    </section>
  );
}