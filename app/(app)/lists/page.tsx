import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { ListGrid } from "@/components/ListCard";
import { getCurrentProfile, requireUser } from "@/lib/auth";
import { getLists, listPath } from "@/lib/lists";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My lists" };

export default function ListsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-accent-ink sm:text-4xl">My lists</h1>
        <Link href="/lists/new" className="btn-ghost shrink-0" aria-label="New list">
          <Icon name="add" />
          <span className="hidden sm:inline">New list</span>
        </Link>
      </div>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-surface-2" aria-busy="true" />}>
        <Lists />
      </Suspense>
    </div>
  );
}

async function Lists() {
  const user = await requireUser("/lists");
  const supabase = await createClient();
  const [lists, profile] = await Promise.all([getLists(supabase, user.id), getCurrentProfile()]);

  return (
    <ListGrid
      lists={lists}
      // Same view visitors get; the Edit button lives on that page.
      hrefFor={(l) => (profile ? listPath(profile.username, l.slug) : `/lists/${l.id}/edit`)}
      empty="No lists yet. Use “New list” to group your favourites, like “Best of 2026” or “Comfort movies”."
    />
  );
}
