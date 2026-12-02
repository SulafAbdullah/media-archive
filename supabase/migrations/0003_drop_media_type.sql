-- Media Archive: finish the move to categories (step 2 of 2).
-- Run ONLY after the categories code is deployed and working.
-- This is destructive: it removes media_items.type and the media_type enum.

-- Catch items added by the old code between 0002 and the deploy.
update public.media_items m
set category_id = c.id
from public.categories c
where m.category_id is null and c.user_id = m.user_id and c.slug = m.type::text;

alter table public.media_items alter column category_id set not null;
alter table public.media_items drop column type;
drop type public.media_type;
