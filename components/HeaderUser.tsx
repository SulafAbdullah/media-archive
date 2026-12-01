import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";
import { Icon } from "./Icon";

/** Right side of the header. Reads the session, so render inside <Suspense>. */
export async function HeaderUser({ showArchiveLink }: { showArchiveLink: boolean }) {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <>
        <Link href="/login" className="rounded-lg px-2 py-1.5 text-sm font-medium hover:bg-surface-2">
          Log in
        </Link>
        <Link href="/signup" className="btn-primary px-3 py-1.5 text-sm">
          Sign up
        </Link>
      </>
    );
  }

  return (
    <>
      {showArchiveLink && (
        <Link href="/dashboard" className="btn-primary px-3 py-1.5 text-sm" aria-label="My archive">
          <Icon name="dashboard" className="text-[20px]!" />
          <span className="hidden sm:inline">My archive</span>
        </Link>
      )}
      <form action={signOut}>
        <button
          type="submit"
          aria-label="Log out"
          title="Log out"
          className="grid size-9 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-ink"
        >
          <Icon name="logout" />
        </button>
      </form>
    </>
  );
}

export function HeaderUserSkeleton() {
  return <div className="h-8 w-24 animate-pulse rounded-xl bg-surface-2" />;
}
