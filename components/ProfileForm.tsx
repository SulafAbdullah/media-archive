"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/actions/profile";
import { submitWithoutReset } from "@/lib/forms";
import type { FormState, Profile } from "@/lib/types";
import { FormMessage } from "./FormMessage";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(updateProfile, {});

  return (
    <form onSubmit={submitWithoutReset(formAction)} className="grid max-w-lg gap-4">
      <div>
        <label htmlFor="username" className="label">Username</label>
        <input
          id="username"
          name="username"
          required
          pattern="[a-z0-9_]{3,24}"
          title="3–24 characters: lowercase letters, numbers or _"
          defaultValue={profile.username}
          className="field"
        />
      </div>
      <div>
        <label htmlFor="display_name" className="label">Display name</label>
        <input id="display_name" name="display_name" maxLength={60} defaultValue={profile.display_name ?? ""} className="field" />
      </div>
      <div>
        <label htmlFor="bio" className="label">Bio</label>
        <textarea id="bio" name="bio" rows={3} maxLength={280} defaultValue={profile.bio ?? ""} className="field" dir="auto" />
      </div>
      <FormMessage state={state} />
      <div>
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Saving…" : "Save profile"}
        </button>
      </div>
    </form>
  );
}
