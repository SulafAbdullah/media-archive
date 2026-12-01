-- Imports the original "What I Did This Summer" (Summer 2024) archive
-- into YOUR account.
--
-- 1. Sign up in the app first.
-- 2. Replace YOUR_USERNAME below with your username.
-- 3. Run this in the Supabase SQL Editor.
--
-- Covers point at images bundled in /public/covers, so they work without uploading.

with me as (
  select id from public.profiles where username = 'YOUR_USERNAME'
)
insert into public.media_items (user_id, type, title, creator, cover_url, link, tags, consumed_on)
select me.id, v.type::public.media_type, v.title, v.creator, v.cover_url, v.link, v.tags, date '2024-08-01'
from me, (values
  -- Books
  ('book',  'Midnight Library',          'Matt Haig',         '/covers/midnight-library.jpg',         null, array['summer-2024']),
  ('book',  'Turtles All The Way Down',  'John Green',        '/covers/turtles-all-the-way-down.jpg', null, array['summer-2024']),
  ('book',  'Scattered Minds',           'Gabor Maté',        '/covers/scattered-minds.webp',         null, array['summer-2024']),
  ('book',  'Big Magic',                 'Elizabeth Gilbert', '/covers/big-magic.jpg',                null, array['summer-2024']),
  ('book',  'هيا نوقظ الشمس',            'José Mauro',        '/covers/my-sweet-orange-tree.jpg',     null, array['summer-2024']),
  -- TV & movies
  ('tv',    'Dark Matter',               null, '/covers/dark-matter.jpg',       null, array['summer-2024','drama','sci-fi','thriller']),
  ('tv',    'Defending Jacob',           null, '/covers/defending-jacob.jpg',   null, array['summer-2024','mini-series','drama','crime','thriller']),
  ('movie', 'The Fall Guy',              null, '/covers/the-fall-guy.jpg',      null, array['summer-2024','action','comedy','drama']),
  ('movie', 'Sharper',                   null, '/covers/sharper.jpg',           null, array['summer-2024','crime','drama','thriller']),
  ('tv',    'Home Before Dark',          null, '/covers/home-before-dark.jpg',  null, array['summer-2024','crime','drama','mystery']),
  -- Music
  ('music', 'The Secret Of Us',                         'Gracie Abrams',     '/covers/the-secret-of-us.jpg',          null, array['summer-2024','album']),
  ('music', 'empathogen',                               'WILLOW',            '/covers/empathogen.jpg',                null, array['summer-2024','album']),
  ('music', 'The Rise and Fall of a Midwest Princess',  'Chappell Roan',     '/covers/midwest-princess.jpg',          null, array['summer-2024','album']),
  ('music', 'HIT ME HARD AND SOFT',                     'Billie Eilish',     '/covers/hit-me-hard-and-soft.jpg',      null, array['summer-2024','album']),
  ('music', 'Deira',                                    'Saint Levant',      '/covers/deira.jpg',                     null, array['summer-2024','album']),
  ('music', 'In Search Of The Antidote',                'FLETCHER',          '/covers/in-search-of-the-antidote.jpg', null, array['summer-2024','album']),
  ('music', 'NEVER NEED ME',                            'Rachel Chinouriri', '/covers/never-need-me.jpg',             null, array['summer-2024','song']),
  ('music', 'GOOD LUCK, BABE!',                         'Chappell Roan',     '/covers/good-luck-babe.jpg',            null, array['summer-2024','song']),
  ('music', 'invisible',                                'SULAF',             '/covers/invisible.jpg',                 null, array['summer-2024','song']),
  ('music', 'CHUNKS',                                   'SULAF',             '/covers/sulaf-cover.jpg',               null, array['summer-2024','song']),
  ('music', 'If you want my honesty',                   'SULAF',             '/covers/sulaf-cover.jpg',               null, array['summer-2024','song']),
  -- Videos
  ('video', 'Engineers Diary: Episode 1',  null, '/covers/engineers-diary.jpg',   'https://youtu.be/TO4II7tOrc8',  array['summer-2024']),
  ('video', 'Capcut VS Davinci Resolve',   null, '/covers/capcut-vs-davinci.png', 'https://youtu.be/-WWUol9njGA',  array['summer-2024'])
) as v(type, title, creator, cover_url, link, tags);
