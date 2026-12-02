import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { getCurrentUser } from "@/lib/auth";
import { CATEGORY_PRESETS } from "@/lib/media";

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
    <div className="space-y-10 sm:space-y-14">
      <section className="rounded-3xl bg-sun px-5 py-10 text-center text-navy sm:px-12 sm:py-14 dark:bg-surface-2 dark:text-ink">
        <h1 className="font-display text-4xl text-accent-ink sm:text-6xl">Media Archive</h1>
        <p className="mx-auto mt-4 max-w-xl sm:text-lg">
          Keep track of the books you read, the shows you binge, the music on repeat and the things you make, then
          share it all with one link.
        </p>
        <div className="mt-8 flex justify-center">
          <Suspense fallback={<div className="h-10 w-48 animate-pulse rounded-xl bg-white/50" />}>
            <HomeCta />
          </Suspense>
        </div>
      </section>

      <section aria-labelledby="categories-heading">
        <h2 id="categories-heading" className="mb-4 font-display text-2xl sm:text-3xl">What can you archive?</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {CATEGORY_PRESETS.map((t) => (
            <div key={t.slug} className="relative overflow-hidden rounded-2xl border border-line bg-sky">
              <div className="relative aspect-[4/3]">
                <Image src={CATEGORY_IMAGES[t.slug]} alt="" fill sizes="(min-width: 640px) 33vw, 50vw" className="object-cover" />
              </div>
              <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1.5 rounded-xl bg-accent px-2 py-1 font-display text-lg text-navy shadow sm:text-xl">
                <Icon name={t.icon} className="text-[20px]!" /> {t.name}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-muted">…or make up your own: podcasts, games, recipes, anything.</p>
      </section>
    </div>
  );
}

/** Signed-out visitors get sign-up; signed-in users already have "My archive" in the header. */
async function HomeCta() {
  const user = await getCurrentUser();
  if (user) return null;
  return (
    <Link href="/signup" className="btn-primary">
      Create your archive
    </Link>
  );
}
