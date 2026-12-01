"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { signIn, signUp } from "@/app/actions/auth";
import { submitWithoutReset } from "@/lib/forms";
import type { FormState } from "@/lib/types";
import { FormMessage } from "./FormMessage";

/** Reads ?next= and ?error= from the URL — render inside <Suspense>. */
export function LoginForm() {
  const params = useSearchParams();
  const [state, formAction, pending] = useActionState<FormState, FormData>(signIn, {
    error: params.get("error") ?? undefined,
  });

  return (
    <form onSubmit={submitWithoutReset(formAction)} className="grid gap-4">
      <input type="hidden" name="next" value={params.get("next") ?? "/dashboard"} />
      <div>
        <label htmlFor="identifier" className="label">Username or email</label>
        <input
          id="identifier"
          name="identifier"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          className="field"
        />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
      </div>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Logging in…" : "Log in"}
      </button>
      <p className="text-center text-sm text-muted">
        New here?{" "}
        <Link href="/signup" className="font-medium text-accent-ink hover:underline">Create an account</Link>
      </p>
    </form>
  );
}

export function SignupForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(signUp, {});

  if (state.message) {
    return (
      <div className="grid gap-4 text-center">
        <FormMessage state={state} />
        <Link href="/login" className="btn-primary">Go to log in</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submitWithoutReset(formAction)} className="grid gap-4">
      <div>
        <label htmlFor="username" className="label">Username</label>
        <input
          id="username"
          name="username"
          required
          minLength={3}
          maxLength={24}
          pattern="[a-z0-9_]{3,24}"
          title="3–24 characters: lowercase letters, numbers or _"
          autoComplete="username"
          className="field"
        />
        <p className="mt-1 text-xs text-muted">Your shareable page will be yoursite/username</p>
      </div>
      <div>
        <label htmlFor="display_name" className="label">Display name</label>
        <input id="display_name" name="display_name" maxLength={60} autoComplete="name" className="field" />
      </div>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field" />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="field" />
      </div>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Creating account…" : "Sign up"}
      </button>
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent-ink hover:underline">Log in</Link>
      </p>
    </form>
  );
}
