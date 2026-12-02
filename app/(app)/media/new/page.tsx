import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { MediaForm } from "@/components/MediaForm";
import { requireUser } from "@/lib/auth";
import { getCategories } from "@/lib/categories";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Add media" };

export default function NewMediaPage({ searchParams }: PageProps<"/media/new">) {
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/dashboard" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <Icon name="arrow_back" className="text-base!" /> Back to archive
      </Link>
      <h1 className="mb-6 font-display text-3xl text-accent-ink sm:text-4xl">Add to your archive</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface-2" />}>
        <NewMedia searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function NewMedia({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ type }, user] = await Promise.all([searchParams, requireUser("/media/new")]);
  const supabase = await createClient();
  const categories = await getCategories(supabase, user.id);
  const defaultCategory = categories.find((c) => c.slug === type)?.name;
  return <MediaForm categories={categories} defaultCategory={defaultCategory} />;
}
