import type { ReactNode } from "react";
import type { MediaItem } from "@/lib/types";
import { MediaCard } from "./MediaCard";

type Props = {
  items: (MediaItem & { owner?: string })[];
  editable?: boolean;
  empty?: ReactNode;
};

export function MediaGrid({ items, editable, empty }: Props) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line p-10 text-center text-muted">
        {empty ?? "Nothing here yet."}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 items-start gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((item) => (
        <MediaCard key={item.id} item={item} editable={editable} owner={item.owner} />
      ))}
    </div>
  );
}

export function MediaGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" aria-busy="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="aspect-[2/3] animate-pulse rounded-2xl bg-surface-2" />
      ))}
    </div>
  );
}
