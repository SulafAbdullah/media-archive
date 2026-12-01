import type { Metadata } from "next";
import { SignupForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-sm rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
      <h1 className="mb-6 text-center font-display text-3xl text-accent-ink sm:text-4xl">Start your archive</h1>
      <SignupForm />
    </div>
  );
}
