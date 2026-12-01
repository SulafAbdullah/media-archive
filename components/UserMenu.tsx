import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { getCurrentProfile } from "@/lib/auth";
import { Icon } from "./Icon";

/** Reads the session — render inside <Suspense>. */
export async function UserMenu() {
  const profile = await getCurrentProfile();

  if (!profile) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login" className="btn-ghost py-1.5">
          Log in
        </Link>
        <Link href="/signup" className="btn-primary py-1.5">
          Sign up
        </Link>
      </div>
    );
  }

  const name = profile.display_name || profile.username;
  return (
    <div className="flex items-center gap-2">
      <Link href="/media/new" className="btn-primary hidden py-1.5 sm:inline-flex">
        <Icon name="add" /> Add
      </Link>
      <Link
        href={`/u/${profile.username}`}
        className="flex items-center gap-2 rounded-xl px-2 py-1 hover:bg-surface-2"
        title="Your public profile"
      >
        <span className="grid size-8 place-items-center rounded-full bg-sky font-semibold text-navy">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-32 truncate text-sm lg:inline">@{profile.username}</span>
      </Link>
      <form action={signOut}>
        <button
          type="submit"
          aria-label="Log out"
          title="Log out"
          className="grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-ink"
        >
          <Icon name="logout" />
        </button>
      </form>
    </div>
  );
}

export function UserMenuSkeleton() {
  return <div className="h-9 w-36 animate-pulse rounded-xl bg-surface-2" />;
}
