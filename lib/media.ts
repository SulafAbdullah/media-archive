import type { CategoryColor, CoverAspect, MediaStatus } from "./types";

/** A suggested category. Picking one pre-fills the icon, cover shape and creator label. */
export type CategoryPreset = {
  slug: string;
  name: string;
  icon: string;
  color: CategoryColor;
  cover_aspect: CoverAspect;
  creator_label: string;
};

export const CATEGORY_PRESETS: CategoryPreset[] = [
  { slug: "book", name: "Books", icon: "menu_book", color: "accent", cover_aspect: "portrait", creator_label: "Author" },
  { slug: "movie", name: "Movies", icon: "movie", color: "sky", cover_aspect: "portrait", creator_label: "Director" },
  { slug: "tv", name: "TV Shows", icon: "tv", color: "navy", cover_aspect: "portrait", creator_label: "Creator" },
  { slug: "music", name: "Music", icon: "music_note", color: "sun", cover_aspect: "square", creator_label: "Artist" },
  { slug: "video", name: "Videos", icon: "play_circle", color: "accent", cover_aspect: "wide", creator_label: "Channel" },
  { slug: "project", name: "Projects", icon: "code", color: "sky", cover_aspect: "wide", creator_label: "Made with" },
];

export const COVER_ASPECT_CLASS: Record<CoverAspect, string> = {
  portrait: "aspect-[2/3]",
  square: "aspect-square",
  wide: "aspect-video",
};

export const COVER_ASPECT_LABELS: Record<CoverAspect, string> = {
  portrait: "Tall (books, posters)",
  square: "Square (albums)",
  wide: "Wide (videos, screenshots)",
};

/** Icons a user can pick for a new category (all exist in Material Symbols Rounded). */
export const ICON_CHOICES = [
  "category", "menu_book", "movie", "tv", "music_note", "play_circle", "code", "podcasts",
  "headphones", "sports_esports", "brush", "palette", "photo_camera", "restaurant",
  "school", "article", "travel_explore", "fitness_center", "theater_comedy", "star",
];

export const DEFAULT_CATEGORY_ICON = "category";
export const DEFAULT_CREATOR_LABEL = "Creator";

export const STATUS_LABELS: Record<MediaStatus, string> = {
  planned: "Want to",
  in_progress: "In progress",
  done: "Done",
};

export const COVER_BUCKET = "covers";
export const MAX_COVER_BYTES = 5 * 1024 * 1024;
export const ALLOWED_COVER_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
