import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteMedia } from "@/app/actions/media";
import { DeleteButton } from "@/components/DeleteButton";
import { Icon } from "@/components/Icon";
import { MediaForm } from "@/components/MediaForm";
import { requireUser } from "@/lib/auth";
import { getCategories } from "@/lib/categories";
import { createClient } from "@/lib/supabase/server";
import type { MediaItem } from "@/lib/types";

export const metadata: Metadata = { title: "Edit media" };

export default function EditMediaPage({ params }: PageProps<"/media/[id]/edit">) {
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/dashboard" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <Icon name="arrow_back" className="text-base!" /> Back to archive
      </Link>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface-2" />}>
        <EditMedia params={params} />
      </Suspense>
    </div>
  );
}

async function EditMedia({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/media/${id}/edit`);
  const supabase = await createClient();

  const categories = await getCategories(supabase, user.id);
  const { data: item } = await supabase
    .from("media_items")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!item) notFound();

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 break-words font-display text-3xl text-accent-ink sm:text-4xl" dir="auto">Edit “{item.title}”</h1>
        <form action={deleteMedia}>
          <input type="hidden" name="id" value={item.id} />
          <DeleteButton title={item.title} />
        </form>
      </div>
      <MediaForm item={item as MediaItem} categories={categories} />
    </>
  );
}
