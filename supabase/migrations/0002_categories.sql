-- Media Archive: user-defined categories (step 1 of 2, additive and safe).
-- Run in the Supabase SQL Editor BEFORE deploying the code that uses categories.
-- The old media_items.type column stays until 0003, so the live site keeps working.
--
-- Categories are created by the app when an item uses a new name, and removed
-- automatically (trigger below) when their last item goes away.

-- ---------------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------------
create table public.categories (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 40),
  slug          text not null check (slug ~ '^[a-z0-9-]{1,40}$'),
  icon          text not null default 'category' check (char_length(icon) <= 40),
  color         text not null default 'accent' check (color in ('accent', 'sky', 'sun', 'navy')),
  cover_aspect  text not null default 'portrait' check (cover_aspect in ('portrait', 'square', 'wide')),
  creator_label text not null default 'Creator' check (char_length(creator_label) between 1 and 30),
  position      integer not null default 0,
  created_at    timestamptz not null default now(),
  unique (user_id, slug)
);

create index categories_user_position_idx on public.categories (user_id, position);

alter table public.categories enable row level security;

-- Category names are public (profile tabs need them); only the owner can change them.
create policy "categories are viewable by everyone"
  on public.categories for select
  using (true);

create policy "users can add their own categories"
  on public.categories for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "users can update their own categories"
  on public.categories for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "users can delete their own categories"
  on public.categories for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

-- ---------------------------------------------------------------------------
-- Existing users: create a category for each type they already use.
-- Slugs match the old media_type values so ?type=book links keep working.
-- ---------------------------------------------------------------------------
insert into public.categories (user_id, slug, name, icon, color, cover_aspect, creator_label, position)
select u.user_id, t.slug, t.name, t.icon, t.color, t.cover_aspect, t.creator_label, t.position
from (select distinct user_id, type::text as slug from public.media_items) u
join (values
  ('book',    'Books',    'menu_book',   'accent', 'portrait', 'Author',    0),
  ('movie',   'Movies',   'movie',       'sky',    'portrait', 'Director',  1),
  ('tv',      'TV Shows', 'tv',          'navy',   'portrait', 'Creator',   2),
  ('music',   'Music',    'music_note',  'sun',    'square',   'Artist',    3),
  ('video',   'Videos',   'play_circle', 'accent', 'wide',     'Channel',   4),
  ('project', 'Projects', 'code',        'sky',    'wide',     'Made with', 5)
) as t (slug, name, icon, color, cover_aspect, creator_label, position) on t.slug = u.slug;

-- ---------------------------------------------------------------------------
-- Link items to categories. Nullable for now so the old code can still insert.
-- on delete restrict: a category that still has items can never be deleted.
-- ---------------------------------------------------------------------------
alter table public.media_items
  add column category_id uuid references public.categories (id) on delete restrict;

update public.media_items m
set category_id = c.id
from public.categories c
where c.user_id = m.user_id and c.slug = m.type::text;

create index media_items_category_idx on public.media_items (category_id);

-- The new code no longer writes the old type column, so it must not be required.
alter table public.media_items alter column type drop not null;

-- An item may only use one of its owner's own categories.
drop policy "users can add their own items" on public.media_items;
drop policy "users can update their own items" on public.media_items;

create policy "users can add their own items"
  on public.media_items for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and (category_id is null or exists (
      select 1 from public.categories c where c.id = category_id and c.user_id = (select auth.uid())
    ))
  );

create policy "users can update their own items"
  on public.media_items for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (category_id is null or exists (
      select 1 from public.categories c where c.id = category_id and c.user_id = (select auth.uid())
    ))
  );

-- ---------------------------------------------------------------------------
-- Auto-delete a category when its last item is deleted or moved elsewhere.
-- Runs as the user, so RLS still applies (they can only delete their own).
-- ---------------------------------------------------------------------------
create or replace function public.prune_empty_category()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  delete from public.categories c
  where c.id = old.category_id
    and not exists (select 1 from public.media_items m where m.category_id = c.id);
  return null;
end;
$$;

create trigger media_items_prune_category_on_delete
  after delete on public.media_items
  for each row
  when (old.category_id is not null)
  execute function public.prune_empty_category();

create trigger media_items_prune_category_on_move
  after update of category_id on public.media_items
  for each row
  when (old.category_id is not null and old.category_id is distinct from new.category_id)
  execute function public.prune_empty_category();
