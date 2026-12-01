import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProfileForm } from "@/components/ProfileForm";
import { getCurrentProfile, requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 font-display text-3xl text-accent-ink sm:text-4xl">Settings</h1>
      <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-surface-2" />}>
        <Settings />
      </Suspense>
    </div>
  );
}

async function Settings() {
  const user = await requireUser("/settings");
  const profile = await getCurrentProfile();

  if (!profile) {
    return (
      <p className="text-muted">
        Your profile wasn’t found. Make sure the database migration (supabase/migrations/0001_init.sql) has been run.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="mb-4 text-lg font-semibold">Profile</h2>
        <ProfileForm profile={profile} />
      </section>
      <section className="rounded-2xl border border-line bg-surface p-6 text-sm">
        <h2 className="mb-2 text-lg font-semibold">Account</h2>
        <p className="text-muted">Signed in as {user.email}</p>
        <p className="mt-2">
          Public page:{" "}
          <Link href={`/${profile.username}`} className="font-medium text-accent-ink hover:underline">
            /{profile.username}
          </Link>
        </p>
      </section>
    </div>
  );
}
