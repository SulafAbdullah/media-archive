import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
      <h1 className="mb-6 text-center font-display text-3xl text-accent-ink sm:text-4xl">Welcome back</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
