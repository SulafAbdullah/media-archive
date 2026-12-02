-- Media Archive: lists / collections.
-- Run in the Supabase SQL Editor BEFORE deploying the code that uses lists.
--
-- A list is a named, orderable set of the owner's own media items.
-- Private items inside a public list stay hidden from visitors: media_items
-- RLS still applies when list_items is joined to it.

create table public.lists (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 80),
  slug        text not null check (slug ~ '^[a-z0-9-]{1,60}$'),
  description text check (char_length(description) <= 500),
  is_public   boolean not null default true,
  created_at  timestamptz not null default now(),
  unique (user_id, slug)
);

create index lists_user_idx on public.lists (user_id, created_at desc);

create table public.list_items (
  list_id       uuid not null references public.lists (id) on delete cascade,
  media_item_id uuid not null references public.media_items (id) on delete cascade,
  position      integer not null default 0,
  added_at      timestamptz not null default now(),
  primary key (list_id, media_item_id)
);

create index list_items_order_idx on public.list_items (list_id, position);
create index list_items_media_idx on public.list_items (media_item_id);

alter table public.lists      enable row level security;
alter table public.list_items enable row level security;

-- Lists: public ones for everyone, private ones only for the owner.
create policy "public lists or own lists are viewable"
  on public.lists for select
  using (is_public or (select auth.uid()) = user_id);

create policy "users can add their own lists"
  on public.lists for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "users can update their own lists"
  on public.lists for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "users can delete their own lists"
  on public.lists for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- List items follow the visibility of their list.
create policy "items of visible lists are viewable"
  on public.list_items for select
  using (exists (
    select 1 from public.lists l
    where l.id = list_id and (l.is_public or l.user_id = (select auth.uid()))
  ));

-- Only the list owner can change it, and only with their own media items.
create policy "users can add to their own lists"
  on public.list_items for insert
  to authenticated
  with check (
    exists (select 1 from public.lists l where l.id = list_id and l.user_id = (select auth.uid()))
    and exists (select 1 from public.media_items m where m.id = media_item_id and m.user_id = (select auth.uid()))
  );

create policy "users can reorder their own lists"
  on public.list_items for update
  to authenticated
  using (exists (select 1 from public.lists l where l.id = list_id and l.user_id = (select auth.uid())))
  with check (exists (select 1 from public.lists l where l.id = list_id and l.user_id = (select auth.uid())));

create policy "users can remove from their own lists"
  on public.list_items for delete
  to authenticated
  using (exists (select 1 from public.lists l where l.id = list_id and l.user_id = (select auth.uid())));

grant select on public.lists, public.list_items to anon, authenticated;
grant insert, update, delete on public.lists, public.list_items to authenticated;
