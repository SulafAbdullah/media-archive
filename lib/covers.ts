import { ALLOWED_COVER_TYPES, COVER_BUCKET, MAX_COVER_BYTES } from "@/lib/media";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** Path inside the covers bucket, if this URL points at one of our uploads. */
export function storagePathFromUrl(url: string | null) {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${COVER_BUCKET}/`;
  const index = url.indexOf(marker);
  return index === -1 ? null : decodeURIComponent(url.slice(index + marker.length));
}

/** Uploads to `<user_id>/<uuid>.<ext>` in the public covers bucket; returns the public URL. Throws a user-facing message. */
export async function uploadCover(supabase: Supabase, userId: string, file: File) {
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

export async function removeCover(supabase: Supabase, url: string | null) {
  const path = storagePathFromUrl(url);
  if (path) await supabase.storage.from(COVER_BUCKET).remove([path]);
}
