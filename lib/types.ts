export const COVER_ASPECT_VALUES = ["portrait", "square", "wide"] as const;
export type CoverAspect = (typeof COVER_ASPECT_VALUES)[number];

export const CATEGORY_COLOR_VALUES = ["accent", "sky", "sun", "navy"] as const;
export type CategoryColor = (typeof CATEGORY_COLOR_VALUES)[number];

/** Created automatically when an item uses a new name; removed when its last item goes. */
export type Category = {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  icon: string;
  color: CategoryColor;
  cover_aspect: CoverAspect;
  creator_label: string;
  position: number;
};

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
  category_id: string | null;
  /** Present when the query embeds it: select("*, category:categories(*)"). */
  category?: Category | null;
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

export type List = {
  id: string;
  user_id: string;
  title: string;
  slug: string;
  description: string | null;
  is_public: boolean;
  /** Custom cover; when null the card shows a collage of the first items. */
  cover_url: string | null;
  created_at: string;
};

export type ListItem = {
  list_id: string;
  media_item_id: string;
  position: number;
  /** Present when the query embeds it: select("*, item:media_items(*, category:categories(*))"). */
  item?: MediaItem | null;
};
