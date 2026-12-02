import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { addToList } from "@/app/actions/lists";
import { Icon } from "@/components/Icon";
import { getCurrentUser } from "@/lib/auth";
import { COVER_ASPECT_CLASS, STATUS_LABELS } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";
import type { MediaItem, Profile } from "@/lib/types";

type Params = Promise<{ id: string }>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** RLS decides visibility: public items for everyone, private ones only for their owner. */
async function getItem(id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("media_items").select("*, category:categories(*)").eq("id", id).maybeSingle<MediaItem>();
  return data;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) return { title: "Not found" };
  return { title: item.title, description: item.notes?.slice(0, 160) || undefined };
}

export default function MediaDetailPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-4xl animate-pulse rounded-2xl bg-surface-2" aria-busy="true" />}>
      <MediaDetail params={params} />
    </Suspense>
  );
}

async function MediaDetail({ params }: { params: Params }) {
  const { id } = await params;
  const [item, viewer] = await Promise.all([getItem(id), getCurrentUser()]);
  if (!item) notFound();

  const supabase = await createClient();
  const { data: owner } = await supabase
    .from("profiles")
    .select("username, display_name")
    .eq("id", item.user_id)
    .maybeSingle<Pick<Profile, "username" | "display_name">>();

  const isOwner = viewer?.id === item.user_id;
  const category = item.category;
  const ownerName = owner ? owner.display_name || owner.username : null;
  const backHref = owner ? `/${owner.username}` : "/";
  const consumed = item.consumed_on
    ? new Date(item.consumed_on).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" })
    : null;

  return (
    <article className="mx-auto max-w-4xl">
      <Link href={backHref} className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <Icon name="arrow_back" className="text-base!" /> {ownerName ? `Back to ${ownerName}’s archive` : "Back"}
      </Link>

      <div className="grid gap-6 sm:grid-cols-[minmax(0,240px)_1fr] sm:gap-8">
        <div className={`relative ${COVER_ASPECT_CLASS[category?.cover_aspect ?? "portrait"]} w-full max-w-[240px] overflow-hidden rounded-2xl bg-surface-2 shadow-sm`}>
          {item.cover_url ? (
            <Image src={item.cover_url} alt={`${item.title} cover`} fill sizes="240px" className="object-cover" priority />
          ) : (
            <div className="grid h-full place-items-center text-sky">
              <Icon name={category?.icon ?? "image"} className="text-6xl!" />
            </div>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
            {category && (
              <span className="inline-flex items-center gap-1">
                <Icon name={category.icon} className="text-[18px]!" /> {category.name}
              </span>
            )}
            <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs">{STATUS_LABELS[item.status]}</span>
            {!item.is_public && (
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-xs">
                <Icon name="lock" className="text-sm!" /> Private
              </span>
            )}
          </div>

          <h1 className="mt-2 break-words font-display text-3xl text-accent-ink sm:text-4xl" dir="auto">
            {item.title}
          </h1>
          {item.creator && (
            <p className="mt-1 text-lg text-muted" dir="auto">
              {category?.creator_label ? `${category.creator_label}: ` : ""}
              {item.creator}
            </p>
          )}

          {item.rating ? (
            <p className="mt-3 text-xl text-accent-ink" aria-label={`${item.rating} out of 5`}>
              {"★".repeat(item.rating)}
              <span className="text-line">{"★".repeat(5 - item.rating)}</span>
            </p>
          ) : null}

          {consumed && <p className="mt-3 text-sm text-muted">{item.status === "done" ? "Finished" : "Date"}: {consumed}</p>}

          {item.tags.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-surface-2 px-2.5 py-0.5 text-sm text-muted">
                  {tag}
                </li>
              ))}
            </ul>
          )}

          {item.notes && (
            <section className="mt-6">
              <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-muted">Notes</h2>
              <p className="whitespace-pre-line break-words" dir="auto">
                {item.notes}
              </p>
            </section>
          )}

          {isOwner && <AddToList itemId={item.id} userId={item.user_id} username={owner?.username} />}

          <div className="mt-6 flex flex-wrap gap-2">
            {item.link && (
              <a href={item.link} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                <Icon name="open_in_new" /> Open link
              </a>
            )}
            {isOwner && (
              <Link href={`/media/${item.id}/edit`} className="btn-ghost">
                <Icon name="edit" /> Edit
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Owner only: which lists this item is in, plus a picker to add it to another one. */
async function AddToList({ itemId, userId, username }: { itemId: string; userId: string; username?: string }) {
  const supabase = await createClient();
  const [{ data: lists }, { data: memberships }] = await Promise.all([
    supabase.from("lists").select("id, title, slug").eq("user_id", userId).order("title", { ascending: true }),
    supabase.from("list_items").select("list_id").eq("media_item_id", itemId),
  ]);

  const memberOf = new Set((memberships ?? []).map((m) => m.list_id as string));
  const joined = (lists ?? []).filter((l) => memberOf.has(l.id));
  const others = (lists ?? []).filter((l) => !memberOf.has(l.id));
  if ((lists ?? []).length === 0) {
    return (
      <p className="mt-6 text-sm text-muted">
        <Link href="/lists" className="text-accent-ink hover:underline">Create a list</Link> to group this with other items.
      </p>
    );
  }

  return (
    <section className="mt-6">
      <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-muted">Lists</h2>
      {joined.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1.5">
          {joined.map((l) => (
            <li key={l.id}>
              <Link
                href={username ? `/${username}/lists/${l.slug}` : `/lists/${l.id}`}
                className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-0.5 text-sm hover:underline"
              >
                <Icon name="collections_bookmark" className="text-base!" /> {l.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {others.length > 0 && (
        <form action={addToList} className="flex max-w-sm gap-2">
          <input type="hidden" name="media_item_id" value={itemId} />
          <select name="list_id" className="field min-w-0 flex-1" aria-label="Add to list" required>
            {others.map((l) => (
              <option key={l.id} value={l.id}>{l.title}</option>
            ))}
          </select>
          <button type="submit" className="btn-ghost shrink-0">
            <Icon name="add" /> Add
          </button>
        </form>
      )}
    </section>
  );
}
