"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { ALLOWED_COVER_TYPES, COVER_BUCKET, MAX_COVER_BYTES } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";
import { MEDIA_STATUS_VALUES, MEDIA_TYPE_VALUES, type FormState, type MediaStatus, type MediaType } from "@/lib/types";

type Supabase = Awaited<ReturnType<typeof createClient>>;

function text(formData: FormData, key: string, max: number) {
  const value = String(formData.get(key) ?? "").trim();
  return value ? value.slice(0, max) : null;
}

function parseTags(raw: string | null) {
  if (!raw) return [];
  const tags = raw
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .map((t) => t.slice(0, 30));
  return [...new Set(tags)].slice(0, 10);
}

/** Path inside the covers bucket, if this URL points at one of our uploads. */
function storagePathFromUrl(url: string | null) {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${COVER_BUCKET}/`;
  const index = url.indexOf(marker);
  return index === -1 ? null : decodeURIComponent(url.slice(index + marker.length));
}

async function uploadCover(supabase: Supabase, userId: string, file: File) {
  if (!ALLOWED_COVER_TYPES.includes(file.type)) {
    throw new Error("Cover must be a JPG, PNG, WEBP or GIF image.");
  }
  if (file.size > MAX_COVER_BYTES) throw new Error("Cover image must be 5 MB or smaller.");

  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(COVER_BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error(`Upload failed: ${error.message}`);

  return supabase.storage.from(COVER_BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function saveMedia(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const supabase = await createClient();

  const id = text(formData, "id", 64);
  const type = String(formData.get("type")) as MediaType;
  const status = String(formData.get("status") ?? "done") as MediaStatus;
  const title = text(formData, "title", 200);
  const ratingRaw = Number(formData.get("rating"));

  if (!MEDIA_TYPE_VALUES.includes(type)) return { error: "Pick a media type." };
  if (!MEDIA_STATUS_VALUES.includes(status)) return { error: "Pick a status." };
  if (!title) return { error: "Title is required." };

  const link = text(formData, "link", 500);
  if (link && !/^https?:\/\//i.test(link)) return { error: "Link must start with http:// or https://" };

  const values = {
    type,
    status,
    title,
    creator: text(formData, "creator", 200),
    link,
    notes: text(formData, "notes", 5000),
    rating: ratingRaw >= 1 && ratingRaw <= 5 ? Math.round(ratingRaw) : null,
    tags: parseTags(text(formData, "tags", 400)),
    is_public: formData.get("is_public") === "on",
    consumed_on: text(formData, "consumed_on", 10),
  } as Record<string, unknown>;

  // Existing item (for edits): make sure it belongs to this user.
  let previousCover: string | null = null;
  if (id) {
    const { data: existing } = await supabase
      .from("media_items")
      .select("cover_url")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!existing) return { error: "Item not found." };
    previousCover = existing.cover_url;
  }

  const cover = formData.get("cover");
  try {
    if (cover instanceof File && cover.size > 0) {
      values.cover_url = await uploadCover(supabase, user.id, cover);
    } else if (formData.get("remove_cover") === "on") {
      values.cover_url = null;
    }
  } catch (e) {
    return { error: (e as Error).message };
  }

  const { error } = id
    ? await supabase.from("media_items").update(values).eq("id", id).eq("user_id", user.id)
    : await supabase.from("media_items").insert({ ...values, user_id: user.id });
  if (error) return { error: error.message };

  // Clean up the old uploaded cover if it was replaced or removed.
  if (id && "cover_url" in values && values.cover_url !== previousCover) {
    const oldPath = storagePathFromUrl(previousCover);
    if (oldPath) await supabase.storage.from(COVER_BUCKET).remove([oldPath]);
  }

  redirect(`/dashboard?type=${type}`);
}

export async function deleteMedia(formData: FormData) {
  const user = await requireUser();
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");

  const { data: item } = await supabase
    .from("media_items")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("type, cover_url")
    .maybeSingle();

  const path = storagePathFromUrl(item?.cover_url ?? null);
  if (path) await supabase.storage.from(COVER_BUCKET).remove([path]);

  redirect(item ? `/dashboard?type=${item.type}` : "/dashboard");
}
