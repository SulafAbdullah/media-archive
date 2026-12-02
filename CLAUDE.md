# CLAUDE.md

@AGENTS.md

**Roadmap / where to pick up:** see `TODO.md` (kept local, not committed).

## Project
**Media Archive** is a multi-user app for logging books, movies, TV, music, videos and projects. Public archives live GitHub-style at `/[username]`, and the old `/u/:username` links redirect there. It's built with Next.js 16 (App Router), TypeScript, Tailwind v4 and Supabase (Auth, Postgres, Storage), and deploys to Vercel. The original static site ("What I Did This Summer") is in `legacy/` and is reference only, so don't edit it or import from it.

Commands: `npm run dev`, `npm run build` (also type-checks), `npm run lint`. There is no test suite yet.

## Next.js 16 specifics (these differ from older versions)
- **`cacheComponents: true`.** Anything that reads cookies, `params` or `searchParams` must render inside `<Suspense>`, or the build fails.
  - Pattern used throughout: the page component is synchronous and renders the static heading, plus `<Suspense fallback={skeleton}><AsyncContent params={params} /></Suspense>`. The promise is passed down, not awaited in the page.
  - No `use cache` is used yet, so all data is dynamic.
- **Middleware is now `proxy.ts`**, with `export function proxy`. It refreshes the Supabase session and redirects for protected routes (`lib/supabase/proxy.ts`).
- `error.tsx` receives `retry` (not `reset`). `PageProps<"/route">` and `LayoutProps` are global types generated at build.
- For refreshing data after a Server Action: use `refresh()` from `next/cache`, or `redirect()`.
- Check the bundled docs in `node_modules/next/dist/docs/` before using an unfamiliar API.

## Layout and routes
- `app/(site)/`: public pages (home, login, signup, `[username]` profile). They use `SiteShell`: header, no sidebar, footer.
- `app/(app)/`: signed-in pages (dashboard, media/new, media/[id]/edit, settings). They use `AppShell`: header with a menu button plus a sidebar.
  - The sidebar is hidden on desktop when `html.nav-collapsed` is set (saved in localStorage as `nav`). On screens under 1024px it opens as a drawer instead.
  - Sidebar items are kept to a minimum on purpose: My archive, My public page, Settings.
- Root `app/not-found.tsx` wraps itself in `SiteShell`.
- Keep redundancy low:
  - The dashboard heading has the only "Add" button. Don't add more Add links to the header, sidebar or empty states.
  - Cards show the type badge only in mixed "All" lists (`showType`).
- Top-level `[username]` means new top-level routes must also be added to `RESERVED_USERNAMES` in `lib/usernames.ts`.
- Icons: the Material Symbols stylesheet sets `display` on the icon element and overrides Tailwind's `hidden`/`block`. Put responsive or dark-mode visibility on a wrapper element, not on `<Icon>`.

## Data and auth
- Schema: `supabase/migrations/0001_init.sql`. Tables:
  - `profiles`: created by a trigger on sign-up; the username comes from signup metadata.
  - `categories` (per user: name, slug, icon, color, cover_aspect, creator_label). Created by `saveMedia` when an item uses a new name, and deleted by a DB trigger when their last item is removed or moved. `?type=<slug>` in URLs is the category slug.
  - `media_items` (with `category_id`) and enum `media_status`. The migrations 0002/0003 replaced the old `media_type` enum; 0003 is only run after the categories code is live.
  - Keep `lib/types.ts` in sync with the schema; the types are written by hand.
- **RLS is the real security boundary.** Server Actions still filter by `user_id` and re-check the user with `requireUser()`. Never trust client input for ownership.
- Covers go to the public Storage bucket `covers` at `<user_id>/<uuid>.<ext>`. Upload happens in the `saveMedia` Server Action (5 MB limit; `serverActions.bodySizeLimit` is `6mb`). Old covers are deleted when replaced or removed.
- Supabase clients:
  - `lib/supabase/server.ts`: async, reads cookies. Use it in Server Components, Actions and Route Handlers.
  - `lib/supabase/client.ts`: browser client.
- Read the current user only through `lib/auth.ts` (`getCurrentUser`, `requireUser`, `getCurrentProfile`, all wrapped in React `cache`).
- Env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `..._ANON_KEY`), `NEXT_PUBLIC_SITE_URL`, and the server-only `SUPABASE_SECRET_KEY`.
- Login accepts a username or an email. For a username, `signIn` looks up the email on the server with `lib/supabase/admin.ts`, which uses the secret key and bypasses RLS.
  - Use the admin client only for that kind of server-side lookup.
  - The secret-key role (`service_role`) has no grants on our tables, so `admin.from(...)` fails with "permission denied". Use the admin client only for `auth.admin.*` calls, and read public tables with the normal key.
  - Never return the email to the client.
  - Keep the "wrong username/email or password" error generic, so the form can't be used to find out who has an account.

## Conventions
- Server Actions live in `app/actions/*.ts`, return `FormState` (`{ error?, message? }`), and are used with `useActionState`. Client forms submit via `submitWithoutReset()` (`lib/forms.ts`) so React 19 doesn't clear the fields on a validation error.
- Categories are user data, not code: read them with `getCategories()` (`lib/categories.ts`) or embed them with `select("*, category:categories(*)")`. `CATEGORY_PRESETS` in `lib/media.ts` are only the starter suggestions (Books, Movies...) shown in the Add form and on the home page.
- Styling:
  - Tailwind with tokens in `app/globals.css`: `bg`, `surface`, `surface-2`, `ink`, `muted`, `line`, plus the brand colors `accent` #FF6E43, `navy`, `sky`, `sun`.
  - Use `text-accent-ink` for orange text, because raw `accent` fails contrast on light backgrounds.
  - Shared `@utility` classes: `field`, `label`, `btn-primary`, `btn-ghost`, `btn-danger`.
  - Dark mode uses the `.dark` class on `<html>` (`ThemeToggle` plus an inline script in the layout).
- Fonts: Indie Flower via `font-display` for headings, Geist for body text. Icons are Material Symbols Rounded via `<Icon name="..." />`.
- Images: use `next/image`. Remote images are only allowed from `**.supabase.co` Storage (`next.config.ts`). Bundled images live in `public/covers` and `public/categories`.
