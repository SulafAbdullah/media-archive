import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";

/**
 * Admin client using the SECRET key: bypasses Row Level Security.
 * Server-only. Never import this from a Client Component, and never give
 * the key a NEXT_PUBLIC_ prefix.
 * Used only to look up a user's email for username sign-in.
 */
const SECRET_KEY = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const isAdminConfigured = Boolean(SUPABASE_URL && SECRET_KEY);

export function createAdminClient() {
  return createClient(SUPABASE_URL, SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Email for a username, or null. Never send the result to the browser. */
export async function findEmailByUsername(username: string): Promise<string | null> {
  // Profiles are public, so the normal key can read them. (The secret-key role
  // has no table grants in our migration, and doesn't need any for this.)
  const anon = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: profile } = await anon
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();
  if (!profile) return null;

  // The Auth admin API is the only step that needs the secret key.
  const { data, error } = await createAdminClient().auth.admin.getUserById(profile.id);
  if (error) console.error("Username sign-in lookup failed:", error.message);
  return data.user?.email ?? null;
}
