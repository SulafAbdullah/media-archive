import type { MediaStatus, MediaType } from "./types";

type MediaTypeConfig = {
  value: MediaType;
  label: string; // plural, for nav and headings
  singular: string;
  icon: string; // Material Symbols name
  creatorLabel: string;
  /** Tailwind aspect-ratio class for the cover image */
  aspect: string;
};

export const MEDIA_TYPES: MediaTypeConfig[] = [
  { value: "book", label: "Books", singular: "Book", icon: "menu_book", creatorLabel: "Author", aspect: "aspect-[2/3]" },
  { value: "movie", label: "Movies", singular: "Movie", icon: "movie", creatorLabel: "Director", aspect: "aspect-[2/3]" },
  { value: "tv", label: "TV Shows", singular: "TV Show", icon: "tv", creatorLabel: "Creator", aspect: "aspect-[2/3]" },
  { value: "music", label: "Music", singular: "Music", icon: "music_note", creatorLabel: "Artist", aspect: "aspect-square" },
  { value: "video", label: "Videos", singular: "Video", icon: "play_circle", creatorLabel: "Channel", aspect: "aspect-video" },
  { value: "project", label: "Projects", singular: "Project", icon: "code", creatorLabel: "Made with", aspect: "aspect-video" },
];

export function getMediaType(value: string | null | undefined) {
  return MEDIA_TYPES.find((t) => t.value === value);
}

export const STATUS_LABELS: Record<MediaStatus, string> = {
  planned: "Want to",
  in_progress: "In progress",
  done: "Done",
};

export const COVER_BUCKET = "covers";
export const MAX_COVER_BYTES = 5 * 1024 * 1024;
export const ALLOWED_COVER_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
