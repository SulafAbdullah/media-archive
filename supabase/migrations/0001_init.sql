-- Media Archive: initial schema
-- Run this once in the Supabase SQL Editor (or with `supabase db push`).

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.media_type as enum ('book', 'movie', 'tv', 'music', 'video', 'project');
create type public.media_status as enum ('planned', 'in_progress', 'done');

-- ---------------------------------------------------------------------------
-- Profiles (one per auth user, created automatically on sign-up)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text check (char_length(display_name) <= 60),
  bio          text check (char_length(bio) <= 280),
  avatar_url   text,
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Media items (books, shows, music, videos, projects...)
-- ---------------------------------------------------------------------------
create table public.media_items (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  type        public.media_type not null,
  title       text not null check (char_length(title) between 1 and 200),
  creator     text check (char_length(creator) <= 200),   -- author / director / artist
  cover_url   text,
  link        text,
  notes       text check (char_length(notes) <= 5000),
  rating      smallint check (rating between 1 and 5),
  status      public.media_status not null default 'done',
  tags        text[] not null default '{}',
  is_public   boolean not null default true,
  consumed_on date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index media_items_user_created_idx   on public.media_items (user_id, created_at desc);
create index media_items_public_created_idx on public.media_items (created_at desc) where is_public;

-- keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger media_items_set_updated_at
  before update on public.media_items
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Create a profile row whenever someone signs up.
-- Username comes from sign-up metadata; falls back to user_xxxxxxxx and
-- adds a random suffix if it is already taken.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base      text := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  candidate text;
begin
  if base !~ '^[a-z0-9_]{3,24}$' then
    base := 'user_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;

  candidate := base;
  while exists (select 1 from public.profiles where username = candidate) loop
    candidate := left(base, 19) || '_' || substr(md5(random()::text), 1, 4);
  end loop;

  insert into public.profiles (id, username, display_name)
  values (new.id, candidate, coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), candidate));

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles    enable row level security;
alter table public.media_items enable row level security;

-- Profiles are public; only the owner can edit theirs.
create policy "profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Public items are visible to everyone; private items only to the owner.
create policy "public items or own items are viewable"
  on public.media_items for select
  using (is_public or (select auth.uid()) = user_id);

create policy "users can add their own items"
  on public.media_items for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "users can update their own items"
  on public.media_items for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "users can delete their own items"
  on public.media_items for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.profiles, public.media_items to anon, authenticated;
grant update on public.profiles to authenticated;
grant insert, update, delete on public.media_items to authenticated;

-- ---------------------------------------------------------------------------
-- Storage: public "covers" bucket. Users can only write into a folder named
-- after their own user id:  covers/<user_id>/<file>
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('covers', 'covers', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

create policy "users can upload covers to their own folder"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'covers' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "users can update their own covers"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'covers' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "users can delete their own covers"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'covers' and (storage.foldername(name))[1] = (select auth.uid())::text);
