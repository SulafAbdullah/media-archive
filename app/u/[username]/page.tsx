import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { MediaGrid, MediaGridSkeleton } from "@/components/MediaGrid";
import { getCurrentUser } from "@/lib/auth";
import { MEDIA_TYPES, getMediaType } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";
import type { MediaItem, Profile } from "@/lib/types";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage({ params, searchParams }: PageProps<"/u/[username]">) {
  return (
    <div className="mx-auto max-w-6xl">
      <Suspense
        fallback={
          <>
            <div className="mb-8 h-28 animate-pulse rounded-3xl bg-surface-2" />
            <MediaGridSkeleton />
          </>
        }
      >
        <PublicProfile params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function PublicProfile({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username.toLowerCase())
    .maybeSingle<Profile>();
  if (!profile) notFound();

  const type = getMediaType(typeof query.type === "string" ? query.type : null);
  let itemsQuery = supabase
    .from("media_items")
    .select("*")
    .eq("user_id", profile.id)
    .eq("is_public", true)
    .order("created_at", { ascending: false });
  if (type) itemsQuery = itemsQuery.eq("type", type.value);

  const [{ data: items }, viewer] = await Promise.all([itemsQuery, getCurrentUser()]);
  const isOwner = viewer?.id === profile.id;
  const name = profile.display_name || profile.username;
  const base = `/u/${profile.username}`;

  return (
    <>
      <header className="mb-8 flex flex-wrap items-center gap-5 rounded-3xl bg-sun p-6 text-navy dark:bg-surface-2 dark:text-ink">
        <span className="grid size-20 place-items-center rounded-full bg-sky font-display text-4xl text-navy">
          {name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-4xl" dir="auto">{name}</h1>
          <p className="opacity-75">@{profile.username}</p>
          {profile.bio && <p className="mt-2 max-w-2xl" dir="auto">{profile.bio}</p>}
        </div>
        {isOwner && (
          <Link href="/settings" className="btn-ghost">
            <Icon name="edit" /> Edit profile
          </Link>
        )}
      </header>

      <nav aria-label="Filter by type" className="mb-6 flex gap-2 overflow-x-auto pb-1">
        <FilterChip href={base} active={!type} label="All" />
        {MEDIA_TYPES.map((t) => (
          <FilterChip key={t.value} href={`${base}?type=${t.value}`} active={type?.value === t.value} label={t.label} />
        ))}
      </nav>

      <MediaGrid
        items={(items ?? []) as MediaItem[]}
        editable={isOwner}
        empty={isOwner ? "Nothing public yet. Items you mark public appear here." : `${name} hasn’t shared anything here yet.`}
      />
    </>
  );
}

function FilterChip({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-sm transition ${
        active ? "border-accent bg-accent font-semibold text-navy" : "border-line bg-surface hover:bg-surface-2"
      }`}
    >
      {label}
    </Link>
  );
}
