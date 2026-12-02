import type { createClient } from "@/lib/supabase/server";
import type { List } from "./types";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export type ListSummary = List & {
  /** Items the viewer can see (private items are hidden by RLS for visitors). */
  count: number;
  /** Up to four item covers, in list order, for the collage (used when there is no custom cover). */
  covers: string[];
};

type Row = List & {
  list_items: { position: number; item: { id: string; cover_url: string | null } | null }[];
};

/** A user's lists, newest first. RLS hides private lists from everyone but the owner. */
export async function getLists(supabase: Supabase, userId: string): Promise<ListSummary[]> {
  const { data } = await supabase
    .from("lists")
    .select("*, list_items(position, item:media_items(id, cover_url))")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  return ((data ?? []) as unknown as Row[]).map(({ list_items, ...list }) => {
    const items = list_items.filter((li) => li.item).sort((a, b) => a.position - b.position);
    return {
      ...list,
      count: items.length,
      covers: items.map((li) => li.item!.cover_url).filter((c): c is string => Boolean(c)).slice(0, 4),
    };
  });
}

export function listPath(username: string, slug: string) {
  return `/${username}/lists/${slug}`;
}
