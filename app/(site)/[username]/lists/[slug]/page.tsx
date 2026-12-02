import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { MediaGrid, MediaGridSkeleton } from "@/components/MediaGrid";
import { ShareButton } from "@/components/ShareButton";
import { getCurrentUser } from "@/lib/auth";
import { listPath } from "@/lib/lists";
import { createClient } from "@/lib/supabase/server";
import type { List, ListItem, MediaItem, Profile } from "@/lib/types";

type Params = Promise<{ username: string; slug: string }>;

/** RLS decides visibility: public lists for everyone, private ones only for their owner. */
async function getList(username: string, slug: string) {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username.toLowerCase())
    .maybeSingle<Profile>();
  if (!profile) return null;
  const { data: list } = await supabase
    .from("lists")
    .select("*")
    .eq("user_id", profile.id)
    .eq("slug", slug)
    .maybeSingle<List>();
  return list ? { profile, list } : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { username, slug } = await params;
  const found = await getList(username, slug);
  if (!found) return { title: "Not found" };
  return {
    title: `${found.list.title} by @${found.profile.username}`,
    description: found.list.description || undefined,
  };
}

export default function ListPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<MediaGridSkeleton count={5} />}>
      <PublicList params={params} />
    </Suspense>
  );
}

async function PublicList({ params }: { params: Params }) {
  const { username, slug } = await params;
  const [found, viewer] = await Promise.all([getList(username, slug), getCurrentUser()]);
  if (!found) notFound();
  const { profile, list } = found;

  const supabase = await createClient();
  const { data } = await supabase
    .from("list_items")
    .select("*, item:media_items(*, category:categories(*))")
    .eq("list_id", list.id)
    .order("position", { ascending: true })
    .order("added_at", { ascending: true });
  // Items the viewer isn't allowed to see (private) come back as null: drop them.
  const items = ((data ?? []) as ListItem[]).map((r) => r.item).filter((i): i is MediaItem => Boolean(i));

  const isOwner = viewer?.id === profile.id;
  const ownerName = profile.display_name || profile.username;

  return (
    <div>
      <Link href={`/${profile.username}`} className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <Icon name="arrow_back" className="text-base!" /> Back to {ownerName}’s archive
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="break-words font-display text-3xl text-accent-ink sm:text-4xl" dir="auto">
            {list.title}
            {!list.is_public && <Icon name="lock" className="ml-2 align-middle text-2xl! text-muted" />}
          </h1>
          <p className="text-muted">
            A list by <Link href={`/${profile.username}`} className="hover:underline">@{profile.username}</Link> · {items.length} item{items.length === 1 ? "" : "s"}
          </p>
          {list.description && <p className="mt-3 max-w-2xl whitespace-pre-line" dir="auto">{list.description}</p>}
        </div>
        <div className="flex gap-2">
          {list.is_public && (
            <ShareButton username={profile.username} path={listPath(profile.username, list.slug)} title={list.title} />
          )}
          {isOwner && (
            <Link href={`/lists/${list.id}/edit`} className="btn-ghost">
              <Icon name="edit" /> Edit
            </Link>
          )}
        </div>
      </div>

      <MediaGrid items={items} showType empty="Nothing in this list yet." />
    </div>
  );
}
