export const MEDIA_TYPE_VALUES = ["book", "movie", "tv", "music", "video", "project"] as const;
export type MediaType = (typeof MEDIA_TYPE_VALUES)[number];

export const MEDIA_STATUS_VALUES = ["planned", "in_progress", "done"] as const;
export type MediaStatus = (typeof MEDIA_STATUS_VALUES)[number];

export type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type MediaItem = {
  id: string;
  user_id: string;
  type: MediaType;
  title: string;
  creator: string | null;
  cover_url: string | null;
  link: string | null;
  notes: string | null;
  rating: number | null;
  status: MediaStatus;
  tags: string[];
  is_public: boolean;
  consumed_on: string | null;
  created_at: string;
  updated_at: string;
};

/** Shape returned by Server Actions used with useActionState. */
export type FormState = {
  error?: string;
  message?: string;
};
