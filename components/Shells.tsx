import { Suspense, type ReactNode } from "react";
import { Header } from "./Header";
import { SidebarNav, SidebarNavSkeleton } from "./SidebarNav";

/** Public pages (home, login, profiles): no sidebar. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">
        Media Archive · started as <span className="font-display text-base">What I Did This Summer</span> (2024)
      </footer>
    </div>
  );
}

/** Signed-in pages (archive, add/edit, settings): collapsible sidebar. */
export function AppShell({ children }: { children: ReactNode }) {
  const nav = (
    <Suspense fallback={<SidebarNavSkeleton />}>
      <SidebarNav />
    </Suspense>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header nav={nav} />
      <div className="flex flex-1">
        <aside className="app-sidebar sticky top-16 hidden h-[calc(100vh-4rem)] w-56 shrink-0 overflow-y-auto border-r border-line p-3 lg:block">
          {nav}
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
