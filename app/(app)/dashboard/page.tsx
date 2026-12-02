import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { MediaGrid, MediaGridSkeleton } from "@/components/MediaGrid";
import { ShareButton } from "@/components/ShareButton";
import { getCurrentProfile, requireUser } from "@/lib/auth";
import { getCategories } from "@/lib/categories";
import { STATUS_LABELS } from "@/lib/media";
import { recommend } from "@/lib/recommend";
import { createClient } from "@/lib/supabase/server";
import { MEDIA_STATUS_VALUES, type MediaItem } from "@/lib/types";

export const metadata: Metadata = { title: "My archive" };

type SearchParams = Record<string, string | string[] | undefined>;

const SORTS = {
  newest: { label: "Newest", column: "created_at", ascending: false },
  title: { label: "Title A–Z", column: "title", ascending: true },
  rating: { label: "Top rated", column: "rating", ascending: false },
} as const;

function param(params: SearchParams, key: string) {
  const value = params[key];
  return typeof value === "string" ? value : "";
}

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <div className="mx-auto max-w-6xl">
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Dashboard({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const user = await requireUser("/dashboard");
  const supabase = await createClient();

  const categories = await getCategories(supabase, user.id);
  // "type" is the category slug (kept as the URL param so old ?type=book links still work).
  const type = categories.find((c) => c.slug === param(params, "type"));
  const status = MEDIA_STATUS_VALUES.find((s) => s === param(params, "status"));
  const q = param(params, "q").replace(/[%,()*\\]/g, " ").trim().slice(0, 100);
  const sortKey = (param(params, "sort") in SORTS ? param(params, "sort") : "newest") as keyof typeof SORTS;
  const sort = SORTS[sortKey];

  let query = supabase.from("media_items").select("*, category:categories(*)").eq("user_id", user.id);
  if (type) query = query.eq("category_id", type.id);
  if (status) query = query.eq("status", status);
  if (q) query = query.or(`title.ilike.%${q}%,creator.ilike.%${q}%`);
  query = query.order(sort.column, { ascending: sort.ascending, nullsFirst: false }).order("created_at", { ascending: false });

  const [{ data: items, error }, { data: allItems }, profile] = await Promise.all([
    query,
    supabase.from("media_items").select("category_id").eq("user_id", user.id),
    getCurrentProfile(),
  ]);

  const counts = new Map<string, number>();
  for (const row of allItems ?? []) {
    if (row.category_id) counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
  }
  const total = allItems?.length ?? 0;
  const filtered = Boolean(q || status);

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="truncate font-display text-3xl text-accent-ink sm:text-4xl">{type ? type.name : "My archive"}</h1>
        <div className="flex shrink-0 gap-2">
          {profile && <ShareButton username={profile.username} compact />}
          {/* The one "add" entry point in the app */}
          <Link href={`/media/new${type ? `?type=${type.slug}` : ""}`} className="btn-primary" aria-label="Add media">
            <Icon name="add" />
            <span className="hidden sm:inline">Add</span>
          </Link>
        </div>
      </div>

      {/* Type tabs */}
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <TypeTab href="/dashboard" active={!type} label="All" count={total} />
        {categories.map((c) => (
          <TypeTab
            key={c.id}
            href={`/dashboard?type=${c.slug}`}
            active={type?.id === c.id}
            label={c.name}
            icon={c.icon}
            count={counts.get(c.id) ?? 0}
          />
        ))}
      </div>

      {/* Search / filter (plain GET form — works without JavaScript) */}
      <form className="mb-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="search">
        {type && <input type="hidden" name="type" value={type.slug} />}
        <label className="relative col-span-2 sm:min-w-48 sm:flex-1">
          <span className="sr-only">Search</span>
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search title or creator…" className="field pl-10" />
        </label>
        <select name="status" defaultValue={status ?? ""} className="field sm:w-auto" aria-label="Status">
          <option value="">Any status</option>
          {MEDIA_STATUS_VALUES.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
        <select name="sort" defaultValue={sortKey} className="field sm:w-auto" aria-label="Sort">
          {Object.entries(SORTS).map(([key, s]) => (
            <option key={key} value={key}>{s.label}</option>
          ))}
        </select>
        <button type="submit" className="btn-ghost">Apply</button>
        {filtered && (
          <Link href={type ? `/dashboard?type=${type.slug}` : "/dashboard"} className="btn-ghost">Clear</Link>
        )}
      </form>

      {error ? (
        <p className="text-red-600">Couldn’t load your archive: {error.message}</p>
      ) : (
        <MediaGrid
          items={(items ?? []) as MediaItem[]}
          editable
          showType={!type}
          empty={filtered ? "No matches. Try a different search." : "Nothing here yet. Use the + button to add something."}
        />
      )}

      {type && (
        <Suspense fallback={null}>
          <Recommendations userId={user.id} categorySlug={type.slug} history={(items ?? []) as MediaItem[]} />
        </Suspense>
      )}
    </>
  );
}

function TypeTab({ href, active, label, icon, count }: { href: string; active: boolean; label: string; icon?: string; count: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${
        active ? "border-accent bg-accent font-semibold text-navy" : "border-line bg-surface hover:bg-surface-2"
      }`}
    >
      {icon && <Icon name={icon} className="text-lg!" />}
      {label}
      <span className="rounded-full bg-black/10 px-1.5 text-xs dark:bg-white/10">{count}</span>
    </Link>
  );
}

/** The original books.html recommender, now using other users' public items. */
async function Recommendations({ userId, categorySlug, history }: { userId: string; categorySlug: string; history: MediaItem[] }) {
  if (history.length === 0) return null;
  const supabase = await createClient();
  // Other users' public items in a category with the same slug.
  const { data } = await supabase
    .from("media_items")
    .select("id, title, creator, tags, cover_url, profiles(username), category:categories!inner(slug)")
    .eq("category.slug", categorySlug)
    .eq("is_public", true)
    .neq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(300);

  const picks = recommend(history, data ?? []);
  if (picks.length === 0) return null;

  return (
    <section className="mt-10 rounded-2xl border border-line bg-surface-2 p-5">
      <h2 className="mb-3 flex items-center gap-2 font-display text-2xl">
        <Icon name="auto_awesome" /> Recommended for you
      </h2>
      <ul className="grid gap-2 sm:grid-cols-3">
        {picks.map(({ item, score }) => {
          const owner = (item.profiles as { username: string } | { username: string }[] | null);
          const username = Array.isArray(owner) ? owner[0]?.username : owner?.username;
          return (
            <li key={item.id} className="rounded-xl bg-surface p-3">
              <p className="font-semibold" dir="auto">{item.title}</p>
              {item.creator && <p className="text-sm text-muted">{item.creator}</p>}
              <p className="mt-1 text-xs text-muted">
                {score}% match{username && (
                  <> · from <Link href={`/${username}`} className="hover:underline">@{username}</Link></>
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div>
      <div className="mb-6 h-12 w-64 animate-pulse rounded-xl bg-surface-2" />
      <div className="mb-6 h-10 w-full animate-pulse rounded-xl bg-surface-2" />
      <MediaGridSkeleton />
    </div>
  );
}
