-- Optional custom cover for a list (public URL in the covers bucket).
-- When null, the list card shows a collage of its first items' covers.
alter table public.lists add column cover_url text check (char_length(cover_url) <= 500);
