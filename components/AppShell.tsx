import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ActiveNavLinks } from "./ActiveNavLinks";
import { MobileNav } from "./MobileNav";
import { NavList } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu, UserMenuSkeleton } from "./UserMenu";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
        <div className="flex h-16 items-center gap-2 px-4">
          <MobileNav />
          <Link href="/" className="font-display text-3xl leading-none text-accent-ink">
            Media Archive
          </Link>
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
            <Suspense fallback={<UserMenuSkeleton />}>
              <UserMenu />
            </Suspense>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 overflow-y-auto border-r border-line p-3 md:block">
          <Suspense fallback={<NavList />}>
            <ActiveNavLinks />
          </Suspense>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8">{children}</main>
      </div>

      <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">
        <p>
          Media Archive · started as <span className="font-display text-base">What I Did This Summer</span> (2024)
        </p>
      </footer>
    </div>
  );
}
