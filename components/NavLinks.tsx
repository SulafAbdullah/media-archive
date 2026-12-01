import Link from "next/link";
import { MEDIA_TYPES } from "@/lib/media";
import { Icon } from "./Icon";

export type NavItem = { href: string; label: string; icon: string };

export const NAV_SECTIONS: NavItem[][] = [
  [
    { href: "/", label: "Home", icon: "home" },
    { href: "/dashboard", label: "My archive", icon: "dashboard" },
  ],
  MEDIA_TYPES.map((t) => ({ href: `/dashboard?type=${t.value}`, label: t.label, icon: t.icon })),
  [
    { href: "/media/new", label: "Add media", icon: "add_circle" },
    { href: "/settings", label: "Settings", icon: "settings" },
  ],
];

/** Presentational nav list. `activeHref` comes from ActiveNavLinks on the client. */
export function NavList({ activeHref, onNavigate }: { activeHref?: string; onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {NAV_SECTIONS.map((section, i) => (
        <div key={i} className={i > 0 ? "mt-2 border-t border-line pt-2" : ""}>
          {section.map((item) => {
            const active = item.href === activeHref;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] transition ${
                  active
                    ? "bg-accent font-semibold text-navy"
                    : "text-muted hover:bg-navy hover:text-white dark:hover:bg-surface-2 dark:hover:text-ink"
                }`}
              >
                <Icon name={item.icon} filled={active} />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
