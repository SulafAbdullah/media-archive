"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { requireUser } from "@/lib/auth";
import { slugify } from "@/lib/categories";
import { removeCover, uploadCover } from "@/lib/covers";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function text(formData: FormData, key: string, max: number) {
  const value = String(formData.get(key) ?? "").trim();
  return value ? value.slice(0, max) : null;
}

function uuid(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "");
  return UUID.test(value) ? value : null;
}

/** Creates a list, or updates title / description / visibility. The slug never changes, so shared links keep working. */
export async function saveList(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/lists");
  const supabase = await createClient();

  const id = uuid(formData, "id");
  const title = text(formData, "title", 80);
  if (!title) return { error: "Give the list a title." };
  const values = {
    title,
    description: text(formData, "description", 500),
    is_public: formData.get("is_public") === "on",
  };

  const cover = formData.get("cover");
  const newCover = cover instanceof File && cover.size > 0 ? cover : null;

  if (id) {
    const { data: existing } = await supabase.from("lists").select("cover_url").eq("id", id).eq("user_id", user.id).maybeSingle();
    if (!existing) return { error: "List not found." };

    const update: Record<string, unknown> = { ...values };
    try {
      if (newCover) update.cover_url = await uploadCover(supabase, user.id, newCover);
      else if (formData.get("remove_cover") === "on") update.cover_url = null;
    } catch (e) {
      return { error: (e as Error).message };
    }

    const { error } = await supabase.from("lists").update(update).eq("id", id).eq("user_id", user.id);
    if (error) return { error: error.message };
    if ("cover_url" in update && update.cover_url !== existing.cover_url) await removeCover(supabase, existing.cover_url);
    refresh();
    return { message: "Saved." };
  }

  // New list: find a free slug ("my-list", "my-list-2", ...).
  const base = slugify(title).slice(0, 55);
  const { data: taken } = await supabase.from("lists").select("slug").eq("user_id", user.id).like("slug", `${base}%`);
  const used = new Set((taken ?? []).map((r) => r.slug));
  let slug = base;
  for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;

  let coverUrl: string | null = null;
  try {
    if (newCover) coverUrl = await uploadCover(supabase, user.id, newCover);
  } catch (e) {
    return { error: (e as Error).message };
  }

  const { data, error } = await supabase
    .from("lists")
    .insert({ ...values, cover_url: coverUrl, slug, user_id: user.id })
    .select("id")
    .single();
  if (error || !data) return { error: error?.message ?? "Couldn’t create the list." };
  redirect(`/lists/${data.id}/edit`);
}

export async function deleteList(formData: FormData) {
  const user = await requireUser("/lists");
  const supabase = await createClient();
  const id = uuid(formData, "id");
  if (id) {
    const { data } = await supabase.from("lists").delete().eq("id", id).eq("user_id", user.id).select("cover_url").maybeSingle();
    await removeCover(supabase, data?.cover_url ?? null);
  }
  redirect("/lists");
}

/** Adds one of the user's items to the end of one of their lists. */
export async function addToList(formData: FormData) {
  const user = await requireUser("/lists");
  const supabase = await createClient();
  const listId = uuid(formData, "list_id");
  const itemId = uuid(formData, "media_item_id");
  if (!listId || !itemId) return;

  // RLS also enforces ownership of both; the explicit check gives a clean no-op.
  const { data: list } = await supabase.from("lists").select("id").eq("id", listId).eq("user_id", user.id).maybeSingle();
  if (!list) return;

  const { data: last } = await supabase
    .from("list_items")
    .select("position")
    .eq("list_id", listId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  await supabase
    .from("list_items")
    .upsert({ list_id: listId, media_item_id: itemId, position: (last?.position ?? -1) + 1 }, { onConflict: "list_id,media_item_id", ignoreDuplicates: true });
  refresh();
}

export async function removeFromList(formData: FormData) {
  const user = await requireUser("/lists");
  const supabase = await createClient();
  const listId = uuid(formData, "list_id");
  const itemId = uuid(formData, "media_item_id");
  if (!listId || !itemId) return;

  const { data: list } = await supabase.from("lists").select("id").eq("id", listId).eq("user_id", user.id).maybeSingle();
  if (!list) return;

  await supabase.from("list_items").delete().eq("list_id", listId).eq("media_item_id", itemId);
  refresh();
}

/** Moves an item one step up or down by renumbering the whole list (lists are small). */
export async function moveInList(formData: FormData) {
  const user = await requireUser("/lists");
  const supabase = await createClient();
  const listId = uuid(formData, "list_id");
  const itemId = uuid(formData, "media_item_id");
  const direction = formData.get("direction") === "up" ? -1 : 1;
  if (!listId || !itemId) return;

  const { data: list } = await supabase.from("lists").select("id").eq("id", listId).eq("user_id", user.id).maybeSingle();
  if (!list) return;

  const { data: rows } = await supabase
    .from("list_items")
    .select("media_item_id")
    .eq("list_id", listId)
    .order("position", { ascending: true })
    .order("added_at", { ascending: true });
  const order = (rows ?? []).map((r) => r.media_item_id as string);

  const from = order.indexOf(itemId);
  const to = from + direction;
  if (from === -1 || to < 0 || to >= order.length) return;
  [order[from], order[to]] = [order[to], order[from]];

  await Promise.all(
    order.map((media_item_id, position) =>
      supabase.from("list_items").update({ position }).eq("list_id", listId).eq("media_item_id", media_item_id),
    ),
  );
  refresh();
}
