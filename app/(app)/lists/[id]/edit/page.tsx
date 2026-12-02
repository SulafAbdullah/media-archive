import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { addToList, deleteList, moveInList, removeFromList } from "@/app/actions/lists";
import { DeleteButton } from "@/components/DeleteButton";
import { Icon } from "@/components/Icon";
import { ListForm } from "@/components/ListForm";
import { ShareButton } from "@/components/ShareButton";
import { getCurrentProfile, requireUser } from "@/lib/auth";
import { listPath } from "@/lib/lists";
import { createClient } from "@/lib/supabase/server";
import type { List, ListItem, MediaItem } from "@/lib/types";

export const metadata: Metadata = { title: "Edit list" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function EditListPage({ params }: PageProps<"/lists/[id]/edit">) {
  return (
    <div className="mx-auto max-w-4xl">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface-2" aria-busy="true" />}>
        <EditList params={params} />
      </Suspense>
    </div>
  );
}

async function EditList({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/lists/${id}/edit`);
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();

  const { data: list } = await supabase.from("lists").select("*").eq("id", id).eq("user_id", user.id).maybeSingle<List>();
  if (!list) notFound();

  const [{ data: rows }, { data: all }, profile] = await Promise.all([
    supabase
      .from("list_items")
      .select("*, item:media_items(*, category:categories(*))")
      .eq("list_id", list.id)
      .order("position", { ascending: true })
      .order("added_at", { ascending: true }),
    supabase.from("media_items").select("id, title, creator").eq("user_id", user.id).order("title", { ascending: true }),
    getCurrentProfile(),
  ]);

  const entries = ((rows ?? []) as ListItem[]).filter((r) => r.item);
  const inList = new Set(entries.map((e) => e.media_item_id));
  const available = (all ?? []).filter((m) => !inList.has(m.id));

  return (
    <>
      <Link
        href={profile ? listPath(profile.username, list.slug) : "/lists"}
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"
      >
        <Icon name="arrow_back" className="text-base!" /> Back to list
      </Link>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 break-words font-display text-3xl text-accent-ink sm:text-4xl" dir="auto">{list.title}</h1>
        <div className="flex flex-wrap gap-2">
          {profile && list.is_public && (
            <ShareButton username={profile.username} path={listPath(profile.username, list.slug)} title={list.title} />
          )}
          <form action={deleteList}>
            <input type="hidden" name="id" value={list.id} />
            <DeleteButton title={list.title} />
          </form>
        </div>
      </div>

      <section className="mb-8 rounded-2xl border border-line bg-surface p-6">
        <h2 className="mb-4 text-lg font-semibold">Details</h2>
        <ListForm list={list} />
      </section>

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="mb-4 text-lg font-semibold">Items ({entries.length})</h2>

        {available.length > 0 ? (
          <form action={addToList} className="mb-5 flex gap-2">
            <input type="hidden" name="list_id" value={list.id} />
            <select name="media_item_id" className="field min-w-0 flex-1" aria-label="Item to add" required>
              {available.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}{m.creator ? ` · ${m.creator}` : ""}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-ghost shrink-0">
              <Icon name="add" /> Add
            </button>
          </form>
        ) : (
          <p className="mb-5 text-sm text-muted">
            {inList.size > 0 ? "Everything in your archive is already in this list." : "Your archive is empty. Add some media first."}
          </p>
        )}

        {entries.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line p-6 text-center text-muted">This list is empty.</p>
        ) : (
          <ol className="divide-y divide-line">
            {entries.map((entry, i) => {
              const item = entry.item as MediaItem;
              return (
                <li key={entry.media_item_id} className="flex items-center gap-3 py-2.5">
                  <span className="w-6 shrink-0 text-center text-sm text-muted">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/media/${item.id}`} className="block truncate font-medium hover:underline" dir="auto">
                      {item.title}
                    </Link>
                    {item.creator && <p className="truncate text-sm text-muted">{item.creator}</p>}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <RowButton action={moveInList} listId={list.id} itemId={item.id} icon="arrow_upward" label={`Move ${item.title} up`} direction="up" disabled={i === 0} />
                    <RowButton action={moveInList} listId={list.id} itemId={item.id} icon="arrow_downward" label={`Move ${item.title} down`} direction="down" disabled={i === entries.length - 1} />
                    <RowButton action={removeFromList} listId={list.id} itemId={item.id} icon="close" label={`Remove ${item.title} from list`} />
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}

function RowButton({
  action,
  listId,
  itemId,
  icon,
  label,
  direction,
  disabled,
}: {
  action: (formData: FormData) => Promise<void>;
  listId: string;
  itemId: string;
  icon: string;
  label: string;
  direction?: "up" | "down";
  disabled?: boolean;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="list_id" value={listId} />
      <input type="hidden" name="media_item_id" value={itemId} />
      {direction && <input type="hidden" name="direction" value={direction} />}
      <button
        type="submit"
        disabled={disabled}
        aria-label={label}
        className="grid size-9 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent"
      >
        <Icon name={icon} className="text-xl!" />
      </button>
    </form>
  );
}
