import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_URL, assertSupabaseConfigured } from "./env";

/**
 * Supabase client for Server Components, Server Actions and Route Handlers.
 * Reads the auth session from cookies, so anything that calls this must
 * render behind a <Suspense> boundary (Cache Components).
 */
export async function createClient() {
  const cookieStore = await cookies();
  assertSupabaseConfigured();

  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // Safe to ignore: proxy.ts refreshes the session on every request.
        }
      },
    },
  });
}
