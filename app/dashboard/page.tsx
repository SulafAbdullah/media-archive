import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { MediaGrid, MediaGridSkeleton } from "@/components/MediaGrid";
import { requireUser } from "@/lib/auth";
import { MEDIA_TYPES, STATUS_LABELS, getMediaType } from "@/lib/media";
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

  const type = getMediaType(param(params, "type"));
  const status = MEDIA_STATUS_VALUES.find((s) => s === param(params, "status"));
  const q = param(params, "q").replace(/[%,()*\\]/g, " ").trim().slice(0, 100);
  const sortKey = (param(params, "sort") in SORTS ? param(params, "sort") : "newest") as keyof typeof SORTS;
  const sort = SORTS[sortKey];

  let query = supabase.from("media_items").select("*").eq("user_id", user.id);
  if (type) query = query.eq("type", type.value);
  if (status) query = query.eq("status", status);
  if (q) query = query.or(`title.ilike.%${q}%,creator.ilike.%${q}%`);
  query = query.order(sort.column, { ascending: sort.ascending, nullsFirst: false }).order("created_at", { ascending: false });

  const [{ data: items, error }, { data: allTypes }] = await Promise.all([
    query,
    supabase.from("media_items").select("type").eq("user_id", user.id),
  ]);

  const counts = new Map<string, number>();
  for (const row of allTypes ?? []) counts.set(row.type, (counts.get(row.type) ?? 0) + 1);
  const total = allTypes?.length ?? 0;
  const filtered = Boolean(q || status);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-accent-ink">{type ? type.label : "My archive"}</h1>
          <p className="text-muted">
            {total} item{total === 1 ? "" : "s"} in your archive
          </p>
        </div>
        <Link href={`/media/new${type ? `?type=${type.value}` : ""}`} className="btn-primary">
          <Icon name="add" /> Add {type ? type.singular.toLowerCase() : "media"}
        </Link>
      </div>

      {/* Type tabs */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        <TypeTab href="/dashboard" active={!type} label="All" count={total} />
        {MEDIA_TYPES.map((t) => (
          <TypeTab
            key={t.value}
            href={`/dashboard?type=${t.value}`}
            active={type?.value === t.value}
            label={t.label}
            icon={t.icon}
            count={counts.get(t.value) ?? 0}
          />
        ))}
      </div>

      {/* Search / filter (plain GET form — works without JavaScript) */}
      <form className="mb-6 flex flex-wrap gap-2" role="search">
        {type && <input type="hidden" name="type" value={type.value} />}
        <label className="relative min-w-48 flex-1">
          <span className="sr-only">Search</span>
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search title or creator…" className="field pl-10" />
        </label>
        <select name="status" defaultValue={status ?? ""} className="field w-auto" aria-label="Status">
          <option value="">Any status</option>
          {MEDIA_STATUS_VALUES.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
        <select name="sort" defaultValue={sortKey} className="field w-auto" aria-label="Sort">
          {Object.entries(SORTS).map(([key, s]) => (
            <option key={key} value={key}>{s.label}</option>
          ))}
        </select>
        <button type="submit" className="btn-ghost">Apply</button>
        {filtered && (
          <Link href={type ? `/dashboard?type=${type.value}` : "/dashboard"} className="btn-ghost">Clear</Link>
        )}
      </form>

      {error ? (
        <p className="text-red-600">Couldn’t load your archive: {error.message}</p>
      ) : (
        <MediaGrid
          items={(items ?? []) as MediaItem[]}
          editable
          empty={
            filtered ? (
              "No matches. Try a different search."
            ) : (
              <span>
                Nothing here yet.{" "}
                <Link href={`/media/new${type ? `?type=${type.value}` : ""}`} className="font-medium text-accent-ink hover:underline">
                  Add your first {type ? type.singular.toLowerCase() : "item"}
                </Link>
              </span>
            )
          }
        />
      )}

      {type && (
        <Suspense fallback={null}>
          <Recommendations userId={user.id} type={type.value} history={(items ?? []) as MediaItem[]} />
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
async function Recommendations({ userId, type, history }: { userId: string; type: string; history: MediaItem[] }) {
  if (history.length === 0) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("media_items")
    .select("id, title, creator, tags, cover_url, profiles(username)")
    .eq("type", type)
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
                  <> · from <Link href={`/u/${username}`} className="hover:underline">@{username}</Link></>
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
