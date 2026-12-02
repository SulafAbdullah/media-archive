import type { createClient } from "@/lib/supabase/server";
import type { Category } from "./types";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/**
 * URL-safe id for a category name ("Sci-Fi Books" -> "sci-fi-books").
 * Names with no latin letters (e.g. Arabic) get a stable hash-based slug,
 * so the same name always maps to the same category.
 */
export function slugify(name: string) {
  const clean = name.trim().toLowerCase();
  const slug = clean
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  if (slug) return slug;

  let hash = 5381;
  for (const ch of clean) hash = (hash * 33 + ch.codePointAt(0)!) >>> 0;
  return `c-${hash.toString(36)}`;
}

/** A user's categories in display order. */
export async function getCategories(supabase: Supabase, userId: string) {
  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("user_id", userId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });
  return (data ?? []) as Category[];
}
