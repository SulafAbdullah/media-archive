"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getCategories, slugify } from "@/lib/categories";
import {
  ALLOWED_COVER_TYPES,
  CATEGORY_PRESETS,
  COVER_BUCKET,
  DEFAULT_CATEGORY_ICON,
  DEFAULT_CREATOR_LABEL,
  ICON_CHOICES,
  MAX_COVER_BYTES,
} from "@/lib/media";
import { createClient } from "@/lib/supabase/server";
import {
  CATEGORY_COLOR_VALUES,
  COVER_ASPECT_VALUES,
  MEDIA_STATUS_VALUES,
  type CoverAspect,
  type FormState,
  type MediaStatus,
} from "@/lib/types";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/**
 * Finds the user's category for this name (case-insensitive), or creates it.
 * New categories take their icon / cover shape / creator label from the form,
 * or from a starter preset (Books, Movies...) when the name matches one.
 */
async function resolveCategory(supabase: Supabase, userId: string, name: string, formData: FormData) {
  const slug = slugify(name);
  const existing = await getCategories(supabase, userId);
  const found = existing.find((c) => c.slug === slug || c.name.toLowerCase() === name.toLowerCase());
  if (found) return found;

  const preset = CATEGORY_PRESETS.find((p) => p.slug === slug);
  const icon = text(formData, "category_icon", 40);
  const aspect = String(formData.get("category_aspect"));
  const row = {
    user_id: userId,
    name,
    slug,
    icon: icon && ICON_CHOICES.includes(icon) ? icon : (preset?.icon ?? DEFAULT_CATEGORY_ICON),
    color: preset?.color ?? CATEGORY_COLOR_VALUES[existing.length % CATEGORY_COLOR_VALUES.length],
    cover_aspect: (COVER_ASPECT_VALUES as readonly string[]).includes(aspect)
      ? (aspect as CoverAspect)
      : (preset?.cover_aspect ?? "portrait"),
    creator_label: text(formData, "category_creator_label", 30) ?? preset?.creator_label ?? DEFAULT_CREATOR_LABEL,
    position: existing.reduce((max, c) => Math.max(max, c.position), -1) + 1,
  };

  const { data, error } = await supabase.from("categories").insert(row).select("*").single();
  if (data) return data;

  // Lost a race with another request that created the same slug: use theirs.
  if (error?.code === "23505") {
    const again = (await getCategories(supabase, userId)).find((c) => c.slug === slug);
    if (again) return again;
  }
  throw new Error(error?.message ?? "Couldn’t create the category.");
}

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
  const categoryName = text(formData, "category", 40);
  const status = String(formData.get("status") ?? "done") as MediaStatus;
  const title = text(formData, "title", 200);
  const ratingRaw = Number(formData.get("rating"));

  if (!categoryName) return { error: "Pick or type a category." };
  if (!MEDIA_STATUS_VALUES.includes(status)) return { error: "Pick a status." };
  if (!title) return { error: "Title is required." };

  const link = text(formData, "link", 500);
  if (link && !/^https?:\/\//i.test(link)) return { error: "Link must start with http:// or https://" };

  const values = {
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
  let categorySlug: string;
  try {
    const category = await resolveCategory(supabase, user.id, categoryName, formData);
    values.category_id = category.id;
    categorySlug = category.slug;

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

  redirect(`/dashboard?type=${categorySlug}`);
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
    .select("cover_url")
    .maybeSingle();

  const path = storagePathFromUrl(item?.cover_url ?? null);
  if (path) await supabase.storage.from(COVER_BUCKET).remove([path]);

  // The item's category may have just been removed (it was the last item in it).
  redirect("/dashboard");
}
