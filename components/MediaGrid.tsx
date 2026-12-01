import type { ReactNode } from "react";
import type { MediaItem } from "@/lib/types";
import { MediaCard } from "./MediaCard";

type Props = {
  items: MediaItem[];
  editable?: boolean;
  showType?: boolean;
  empty?: ReactNode;
};

const GRID = "grid grid-cols-2 items-start gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5";

export function MediaGrid({ items, editable, showType, empty }: Props) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line p-8 text-center text-muted sm:p-10">
        {empty ?? "Nothing here yet."}
      </div>
    );
  }

  return (
    <div className={GRID}>
      {items.map((item) => (
        <MediaCard key={item.id} item={item} editable={editable} showType={showType} />
      ))}
    </div>
  );
}

export function MediaGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className={GRID} aria-busy="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="aspect-[2/3] animate-pulse rounded-2xl bg-surface-2" />
      ))}
    </div>
  );
}
