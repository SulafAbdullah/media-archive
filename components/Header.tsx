import { Suspense, type ReactNode } from "react";
import { HeaderUser, HeaderUserSkeleton } from "./HeaderUser";
import { Logo } from "./Logo";
import { MenuButton } from "./MenuButton";
import { ThemeToggle } from "./ThemeToggle";

/**
 * `nav` is given on signed-in app pages: it adds the menu button
 * (sidebar toggle on desktop, drawer on mobile).
 */
export function Header({ nav }: { nav?: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <div className="flex h-14 items-center gap-2 px-3 sm:h-16 sm:px-4">
        {nav && <MenuButton>{nav}</MenuButton>}
        <Logo />
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Suspense fallback={<HeaderUserSkeleton />}>
            <HeaderUser showArchiveLink={!nav} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
