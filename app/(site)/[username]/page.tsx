import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { ListGrid } from "@/components/ListCard";
import { SwipeTabs } from "@/components/SwipeTabs";
import { MediaGrid, MediaGridSkeleton } from "@/components/MediaGrid";
import { ShareButton } from "@/components/ShareButton";
import { getCurrentUser } from "@/lib/auth";
import { getCategories } from "@/lib/categories";
import { getLists, listPath } from "@/lib/lists";
import { createClient } from "@/lib/supabase/server";
import type { MediaItem, Profile } from "@/lib/types";

type Params = Promise<{ username: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function getProfile(username: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username.toLowerCase())
    .maybeSingle<Profile>();
  return data;
}

/** Shared links show "Name (@username)" in chat apps and browser tabs. */
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { username } = await params;
  const profile = await getProfile(username);
  if (!profile) return { title: "Not found" };
  const name = profile.display_name || profile.username;
  return {
    title: `${name} (@${profile.username})`,
    description: profile.bio || `${name}'s archive of books, shows, music, videos and projects.`,
  };
}

export default function ProfilePage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <PublicProfile params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function PublicProfile({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  const profile = await getProfile(username);
  if (!profile) notFound();

  const supabase = await createClient();
  const [{ data }, categories, viewer, allLists] = await Promise.all([
    supabase
      .from("media_items")
      .select("*, category:categories(*)")
      .eq("user_id", profile.id)
      .eq("is_public", true)
      .order("created_at", { ascending: false }),
    getCategories(supabase, profile.id),
    getCurrentUser(),
    getLists(supabase, profile.id),
  ]);

  // Visitors only get public lists from RLS; the owner also sees their private ones (marked with a lock).
  // Hide lists that would show up empty for this viewer.
  const lists = allLists.filter((l) => l.count > 0 || viewer?.id === profile.id);
  const all = (data ?? []) as MediaItem[];
  const showLists = query.view === "lists" && lists.length > 0;
  const type = categories.find((c) => c.slug === query.type);
  const items = type ? all.filter((i) => i.category_id === type.id) : all;
  // Tabs only for categories that have at least one public item.
  const counts = new Map<string, number>();
  for (const item of all) {
    if (item.category_id) counts.set(item.category_id, (counts.get(item.category_id) ?? 0) + 1);
  }

  const isOwner = viewer?.id === profile.id;
  const name = profile.display_name || profile.username;
  const base = `/${profile.username}`;
  const memberSince = new Date(profile.created_at).toLocaleDateString("en", { month: "long", year: "numeric" });

  const archive = (
    <>
      <nav aria-label="Filter by type" className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <FilterTab href={base} active={!type} label="All" count={all.length} />
        {categories.filter((c) => counts.has(c.id)).map((c) => (
          <FilterTab
            key={c.id}
            href={`${base}?type=${c.slug}`}
            active={type?.id === c.id}
            label={c.name}
            icon={c.icon}
            count={counts.get(c.id) ?? 0}
          />
        ))}
      </nav>
      <MediaGrid
        items={items}
        editable={isOwner}
        showType={!type}
        empty={isOwner ? "Nothing public yet. Items you mark public show up here." : `${name} hasn’t shared anything yet.`}
      />
    </>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr] lg:gap-10">
      {/* Profile card */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="flex items-center gap-4 lg:block">
          <span className="grid size-20 shrink-0 place-items-center rounded-full bg-sky font-display text-4xl text-navy ring-4 ring-sun sm:size-24 lg:size-40 lg:text-7xl dark:ring-surface-2">
            {name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 lg:mt-4">
            <h1 className="truncate text-2xl font-bold leading-tight" dir="auto">{name}</h1>
            <p className="truncate text-lg text-muted">@{profile.username}</p>
          </div>
        </div>

        {profile.bio && <p className="mt-4 whitespace-pre-line" dir="auto">{profile.bio}</p>}

        <div className="mt-4 flex gap-2">
          <ShareButton username={profile.username} className="btn-ghost flex-1" />
          {isOwner && (
            <Link href="/settings" className="btn-ghost flex-1">
              <Icon name="edit" /> Edit
            </Link>
          )}
        </div>

        <ul className="mt-5 space-y-1.5 text-sm text-muted">
          <li className="flex items-center gap-2">
            <Icon name="inventory_2" className="text-[18px]!" />
            <span><strong className="text-ink">{all.length}</strong> item{all.length === 1 ? "" : "s"}</span>
          </li>
          <li className="flex items-center gap-2">
            <Icon name="calendar_month" className="text-[18px]!" />
            Joined {memberSince}
          </li>
        </ul>
      </aside>

      {/* Archive, with Lists as a second swipeable tab (like X profiles) */}
      <section aria-label={`${name}'s archive`} className="min-w-0">
        {lists.length > 0 ? (
          <SwipeTabs
            label="Profile sections"
            initial={showLists ? "lists" : "archive"}
            tabs={[
              { id: "archive", label: "Archive", count: all.length, content: archive },
              { id: "lists", label: "Lists", count: lists.length, content: (
                <ListGrid lists={lists} hrefFor={(l) => listPath(profile.username, l.slug)} />
              ) },
            ]}
          />
        ) : (
          archive
        )}
      </section>
    </div>
  );
}

function FilterTab({ href, active, label, icon, count }: { href: string; active: boolean; label: string; icon?: string; count: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition ${
        active ? "bg-accent font-semibold text-navy" : "text-muted hover:bg-surface-2 hover:text-ink"
      }`}
    >
      {icon && <Icon name={icon} className="text-[18px]!" />}
      {label}
      <span className="rounded-full bg-black/10 px-1.5 text-xs dark:bg-white/10">{count}</span>
    </Link>
  );
}

function ProfileSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr] lg:gap-10" aria-busy="true">
      <div className="space-y-3">
        <div className="size-20 animate-pulse rounded-full bg-surface-2 sm:size-24 lg:size-40" />
        <div className="h-6 w-40 animate-pulse rounded bg-surface-2" />
        <div className="h-9 w-full animate-pulse rounded-xl bg-surface-2" />
      </div>
      <MediaGridSkeleton />
    </div>
  );
}
