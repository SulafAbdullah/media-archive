import Link from "next/link";
import { Icon } from "./Icon";

export function Logo() {
  return (
    <Link href="/" aria-label="Media Archive home" className="flex shrink-0 items-center gap-2">
      <span className="grid size-8 place-items-center rounded-lg bg-accent text-navy">
        <Icon name="inventory_2" filled className="text-[20px]!" />
      </span>
      <span className="hidden font-display text-2xl leading-none text-accent-ink min-[400px]:inline sm:text-3xl">
        Media Archive
      </span>
    </Link>
  );
}
