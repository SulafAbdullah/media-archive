import type { Metadata } from "next";
import { SignupForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-sm rounded-3xl border border-line bg-surface p-8 shadow-sm">
      <h1 className="mb-6 text-center font-display text-4xl text-accent-ink">Start your archive</h1>
      <SignupForm />
    </div>
  );
}
