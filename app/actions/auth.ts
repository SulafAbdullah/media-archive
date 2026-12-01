"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { findEmailByUsername, isAdminConfigured } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { validateUsername } from "@/lib/usernames";

/** Only allow redirects to paths on this site. */
function safeNext(value: FormDataEntryValue | null, fallback = "/dashboard") {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

async function siteOrigin() {
  const origin = (await headers()).get("origin");
  return origin ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

// Same message whether the username/email exists or not, so the form
// can't be used to discover who has an account.
const BAD_LOGIN = "Wrong username/email or password.";

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const identifier = String(formData.get("identifier") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!identifier || !password) return { error: "Enter your username or email, and your password." };

  let email = identifier;
  if (!identifier.includes("@")) {
    // Username sign-in: look the email up on the server (needs the secret key).
    if (!isAdminConfigured) {
      return { error: "Username sign-in isn’t set up on this server yet. Please use your email." };
    }
    const username = identifier.toLowerCase().replace(/^@/, "");
    const found = /^[a-z0-9_]{3,24}$/.test(username) ? await findEmailByUsername(username) : null;
    if (!found) return { error: BAD_LOGIN };
    email = found;
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { error: error.code === "invalid_credentials" ? BAD_LOGIN : error.message };
  }

  redirect(safeNext(formData.get("next")));
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const displayName = String(formData.get("display_name") ?? "").trim();

  const usernameError = validateUsername(username);
  if (usernameError) return { error: usernameError };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };

  const supabase = await createClient();

  const { data: taken } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();
  if (taken) return { error: "That username is taken." };

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username, display_name: displayName || username },
      emailRedirectTo: `${await siteOrigin()}/auth/callback?next=/dashboard`,
    },
  });
  if (error) return { error: error.message };

  // If email confirmation is turned off in Supabase, we get a session right away.
  if (data.session) redirect("/dashboard");

  return { message: "Check your email for a confirmation link, then log in." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
