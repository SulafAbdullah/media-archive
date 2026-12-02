"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

export type NavItem = { href: string; label: string; icon: string };

function isActive(href: string, pathname: string) {
  if (href === "/dashboard") return pathname === "/dashboard" || pathname.startsWith("/media/");
  if (href === "/lists") return pathname === "/lists" || pathname.startsWith("/lists/") || /^\/[^/]+\/lists\//.test(pathname);
  return pathname === href;
}

export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {items.map((item) => {
        const active = isActive(item.href, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] transition ${
              active ? "bg-accent font-semibold text-navy" : "text-muted hover:bg-surface-2 hover:text-ink"
            }`}
          >
            <Icon name={item.icon} filled={active} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
