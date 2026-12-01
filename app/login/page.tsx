import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm rounded-3xl border border-line bg-surface p-8 shadow-sm">
      <h1 className="mb-6 text-center font-display text-4xl text-accent-ink">Welcome back</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
