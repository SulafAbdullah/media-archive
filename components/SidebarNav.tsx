import { getCurrentProfile } from "@/lib/auth";
import { NavLinks, type NavItem } from "./NavLinks";

/** Signed-in menu: only what's needed. Reads the session — render inside <Suspense>. */
export async function SidebarNav() {
  const profile = await getCurrentProfile();
  const items: NavItem[] = [
    { href: "/dashboard", label: "My archive", icon: "dashboard" },
    { href: "/lists", label: "My lists", icon: "collections_bookmark" },
    ...(profile ? [{ href: `/${profile.username}`, label: "My public page", icon: "person" }] : []),
    { href: "/settings", label: "Settings", icon: "settings" },
  ];
  return <NavLinks items={items} />;
}

export function SidebarNavSkeleton() {
  return (
    <div className="flex flex-col gap-2" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-10 animate-pulse rounded-xl bg-surface-2" />
      ))}
    </div>
  );
}
