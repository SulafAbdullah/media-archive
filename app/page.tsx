import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { MediaGrid, MediaGridSkeleton } from "@/components/MediaGrid";
import { getCurrentUser } from "@/lib/auth";
import { MEDIA_TYPES } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";
import type { MediaItem } from "@/lib/types";

const CATEGORY_IMAGES: Record<string, string> = {
  book: "/categories/books.jpg",
  movie: "/categories/tv.jpg",
  tv: "/categories/tv.jpg",
  music: "/categories/music.jpg",
  video: "/categories/videos.jpg",
  project: "/categories/projects.jpg",
};

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-14">
      <section className="rounded-3xl bg-sun px-6 py-12 text-center text-navy sm:px-12 dark:bg-surface-2 dark:text-ink">
        <h1 className="font-display text-5xl text-accent-ink sm:text-6xl">Media Archive</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg">
          Keep track of the books you read, the shows you binge, the music on repeat and the things you make, then
          share your archive with friends.
        </p>
        <div className="mt-8 flex justify-center">
          <Suspense fallback={<div className="h-10 w-64 animate-pulse rounded-xl bg-white/50" />}>
            <HomeCta />
          </Suspense>
        </div>
      </section>

      <section aria-labelledby="categories-heading">
        <h2 id="categories-heading" className="mb-4 font-display text-3xl">What can you archive?</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {MEDIA_TYPES.map((t) => (
            <Link
              key={t.value}
              href={`/dashboard?type=${t.value}`}
              className="group relative overflow-hidden rounded-2xl border border-line bg-sky"
            >
              <div className="relative aspect-[4/3]">
                <Image
                  src={CATEGORY_IMAGES[t.value]}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 33vw, 50vw"
                  className="object-cover opacity-90 transition group-hover:scale-105 group-hover:opacity-100"
                />
              </div>
              <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-2 rounded-xl bg-accent px-3 py-1.5 font-display text-xl text-navy shadow transition group-hover:bg-navy group-hover:text-white">
                <Icon name={t.icon} /> {t.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="recent-heading">
        <h2 id="recent-heading" className="mb-4 font-display text-3xl">Fresh from the community</h2>
        <Suspense fallback={<MediaGridSkeleton count={5} />}>
          <RecentPublic />
        </Suspense>
      </section>
    </div>
  );
}

async function HomeCta() {
  const user = await getCurrentUser();
  if (user) {
    return (
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/dashboard" className="btn-primary">
          <Icon name="dashboard" /> Open my archive
        </Link>
        <Link href="/media/new" className="btn-ghost">
          <Icon name="add" /> Add something
        </Link>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Link href="/signup" className="btn-primary">Create your archive</Link>
      <Link href="/login" className="btn-ghost">Log in</Link>
    </div>
  );
}

async function RecentPublic() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("media_items")
    .select("*, profiles(username)")
    .eq("is_public", true)
    .order("created_at", { ascending: false })
    .limit(10);

  if (error) return <p className="text-muted">Couldn’t load recent items: {error.message}</p>;

  const items = (data ?? []).map(({ profiles, ...item }) => ({
    ...(item as MediaItem),
    owner: (profiles as { username: string } | null)?.username,
  }));

  return <MediaGrid items={items} empty="No public items yet. Be the first to add one!" />;
}
