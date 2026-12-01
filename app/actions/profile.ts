"use server";

import { refresh } from "next/cache";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { validateUsername } from "@/lib/usernames";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const displayName = String(formData.get("display_name") ?? "").trim().slice(0, 60);
  const bio = String(formData.get("bio") ?? "").trim().slice(0, 280);

  const usernameError = validateUsername(username);
  if (usernameError) return { error: usernameError };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ username, display_name: displayName || null, bio: bio || null })
    .eq("id", user.id);

  if (error) {
    return { error: error.code === "23505" ? "That username is taken." : error.message };
  }

  refresh();
  return { message: "Profile saved." };
}
