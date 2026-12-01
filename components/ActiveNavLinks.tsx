"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { NavList } from "./NavLinks";

/** Highlights the current page. Must render inside <Suspense> (reads the URL). */
export function ActiveNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const type = useSearchParams().get("type");
  const activeHref = pathname === "/dashboard" && type ? `/dashboard?type=${type}` : pathname;
  return <NavList activeHref={activeHref} onNavigate={onNavigate} />;
}
