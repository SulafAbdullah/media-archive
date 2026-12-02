import Image from "next/image";
import Link from "next/link";
import type { ListSummary } from "@/lib/lists";
import { Icon } from "./Icon";

/** Compact list card: cover (custom, or a collage of the first items), title and count. */
export function ListCard({ list, href }: { list: ListSummary; href: string }) {
  const sizes = "(min-width: 1024px) 15vw, (min-width: 640px) 30vw, 45vw";
  const covers = list.covers;

  return (
    <article className="group relative overflow-hidden rounded-xl border border-line bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="grid aspect-[3/2] grid-cols-2 gap-px bg-line">
        {list.cover_url ? (
          <div className="relative col-span-2 bg-surface-2">
            <Image src={list.cover_url} alt="" fill sizes={sizes} className="object-cover" />
          </div>
        ) : covers.length === 0 ? (
          <div className="col-span-2 grid place-items-center bg-surface-2 text-sky">
            <Icon name="collections_bookmark" className="text-4xl!" />
          </div>
        ) : (
          covers.slice(0, 4).map((src, i, arr) => (
            <div
              key={src + i}
              className={`relative bg-surface-2 ${arr.length === 1 || (arr.length === 3 && i === 0) ? "col-span-2" : ""} ${arr.length <= 2 ? "row-span-2" : ""}`}
            >
              <Image src={src} alt="" fill sizes={sizes} className="object-cover" />
            </div>
          ))
        )}
      </div>
      <div className="px-2.5 py-2">
        <h3 className="flex items-center gap-1 text-sm font-semibold leading-snug" dir="auto">
          <Link href={href} className="line-clamp-1 after:absolute after:inset-0 hover:underline">
            {list.title}
          </Link>
          {!list.is_public && <Icon name="lock" className="shrink-0 text-sm! text-muted" />}
        </h3>
        <p className="text-xs text-muted">
          {list.count} item{list.count === 1 ? "" : "s"}
        </p>
      </div>
    </article>
  );
}

export function ListGrid({ lists, hrefFor, empty }: { lists: ListSummary[]; hrefFor: (l: ListSummary) => string; empty?: string }) {
  if (lists.length === 0) {
    return <div className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">{empty ?? "No lists yet."}</div>;
  }
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {lists.map((l) => (
        <ListCard key={l.id} list={l} href={hrefFor(l)} />
      ))}
    </div>
  );
}
