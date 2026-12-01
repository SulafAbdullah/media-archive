import Image from "next/image";
import Link from "next/link";
import { STATUS_LABELS, getMediaType } from "@/lib/media";
import type { MediaItem } from "@/lib/types";
import { Icon } from "./Icon";

type Props = {
  item: MediaItem;
  /** Show the edit button (owner view). */
  editable?: boolean;
  /** Show "by @username" (public feeds). */
  owner?: string;
};

export function MediaCard({ item, editable, owner }: Props) {
  const type = getMediaType(item.type);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className={`relative ${type?.aspect ?? "aspect-[2/3]"} bg-surface-2`}>
        {item.cover_url ? (
          <Image
            src={item.cover_url}
            alt={`${item.title} cover`}
            fill
            sizes="(min-width: 1280px) 220px, (min-width: 640px) 30vw, 45vw"
            className="object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-sky">
            <Icon name={type?.icon ?? "image"} className="text-5xl!" />
          </div>
        )}

        <div className="absolute left-2 top-2 flex gap-1">
          <span className="rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">{type?.singular}</span>
          {!item.is_public && (
            <span className="grid place-items-center rounded-full bg-black/60 px-1.5 py-0.5 text-white" title="Private">
              <Icon name="lock" className="text-sm!" />
            </span>
          )}
        </div>

        {editable && (
          <Link
            href={`/media/${item.id}/edit`}
            aria-label={`Edit ${item.title}`}
            className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-navy opacity-100 shadow transition hover:bg-accent sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
          >
            <Icon name="edit" className="text-lg!" />
          </Link>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 font-semibold leading-snug" dir="auto">
          {item.link ? (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
              {item.title}
              <Icon name="open_in_new" className="ml-1 align-[-2px] text-sm! text-muted" />
            </a>
          ) : (
            item.title
          )}
        </h3>
        {item.creator && <p className="truncate text-sm text-muted">{item.creator}</p>}

        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-xs text-muted">
          {item.rating ? (
            <span className="text-accent-ink" aria-label={`${item.rating} out of 5`}>
              {"★".repeat(item.rating)}
              <span className="text-line">{"★".repeat(5 - item.rating)}</span>
            </span>
          ) : null}
          {item.status !== "done" && (
            <span className="rounded-full bg-surface-2 px-2 py-0.5">{STATUS_LABELS[item.status]}</span>
          )}
          {owner && (
            <Link href={`/u/${owner}`} className="hover:text-ink hover:underline">
              @{owner}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
