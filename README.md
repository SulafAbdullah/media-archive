# Media Archive

A personal media archive. Sign up, log books, movies, TV shows, music, videos and projects (with cover images, ratings, notes and tags), and share them with one link, GitHub-style: `yoursite.com/your-username`.

It started as **What I Did This Summer** (2024), a static HTML site. That original is kept in [`legacy/`](legacy/).

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · Supabase (Auth, Postgres, Storage) · Vercel

---

## Setup

### 1. Install
```bash
npm install
```

### 2. Create a Supabase project
1. Go to [supabase.com](https://supabase.com), create a new project and wait for it to finish setting up.
2. Copy `.env.example` to `.env.local`.
3. In the Supabase dashboard, click **Connect** (or go to **Project Settings → API Keys**). Copy the **Project URL** and the **publishable key** (the legacy `anon` key also works) into `.env.local`.
4. Also copy the **secret key** (`sb_secret_...`, or the legacy `service_role` key) into `SUPABASE_SECRET_KEY`. Only the server uses it, so people can log in with their username. Keep it private: never commit it, and never give it a `NEXT_PUBLIC_` prefix.

### 3. Create the database
In the Supabase dashboard, open **SQL Editor → New query**. Paste the whole of [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) and click **Run**.

This creates the `profiles` and `media_items` tables, the security rules (Row Level Security), the trigger that creates a profile on sign-up, and the `covers` storage bucket.

### 4. Configure auth
In **Authentication → URL Configuration**:
- **Site URL:** `http://localhost:3000`
- **Redirect URLs:** add `http://localhost:3000/auth/callback`

> **Tip for local development:** go to **Authentication → Sign In / Providers → Email** and turn off **Confirm email**. Sign-up then logs you in straight away, without a confirmation email. Turn it back on before going live.

### 5. Run it
```bash
npm run dev
```
Open http://localhost:3000 and sign up.

### 6. (Optional) Import the original summer 2024 archive
Open [`supabase/seed.sql`](supabase/seed.sql), replace `YOUR_USERNAME` with your username, and run it in the SQL Editor.

---

## Deploy

### GitHub
1. Create an **empty** repository on github.com, named `media-archive` for example. Don't add a README.
2. Then run:
   ```bash
   git remote add origin https://github.com/<you>/media-archive.git
   git push -u origin main
   ```

### Vercel
1. On [vercel.com](https://vercel.com), click **Add New → Project** and import the GitHub repo. The framework is detected automatically.
2. Under **Environment Variables**, add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` and `NEXT_PUBLIC_SITE_URL` (your Vercel URL, e.g. `https://media-archive.vercel.app`).
3. Click **Deploy**.
4. Back in Supabase, open **Authentication → URL Configuration**:
   - Set **Site URL** to the Vercel URL.
   - Add `https://<your-app>.vercel.app/auth/callback` to the **Redirect URLs**.
   - For preview deploys, also add `https://*-<your-vercel-team>.vercel.app/**`.

After that, every push to `main` deploys to production, and every pull request gets a preview URL.

---

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Dev server at http://localhost:3000 |
| `npm run build` | Production build (also type-checks) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

## Project structure
```
app/
  (site)/                  Public pages, no sidebar
    page.tsx               Home
    login/ signup/         Auth pages
    [username]/            Public archive (shareable link)
  (app)/                   Signed-in pages, collapsible sidebar
    dashboard/             Your archive (filter by ?type=, search, sort, share, recommendations)
    media/new/             Add an item
    media/[id]/edit/       Edit / delete an item
    settings/              Edit profile
  auth/callback/route.ts   Email-confirmation landing
  actions/                 Server Actions (auth, media, profile)
components/                Shells, Header, sidebar, MediaCard/Grid, ShareButton, forms
lib/
  supabase/                Browser / server / proxy clients
  auth.ts                  getCurrentUser / requireUser / getCurrentProfile
  media.ts                 Media type config (labels, icons, aspect ratios)
  recommend.ts             Cosine-similarity recommender (ported from legacy books.html)
  usernames.ts             Username rules + reserved names (top-level profile URLs)
proxy.ts                   Session refresh + protected-route redirects (Next 16's "middleware")
supabase/
  migrations/0001_init.sql Schema, RLS, trigger, storage bucket
  seed.sql                 Original summer 2024 items
public/covers, categories  Images from the original site
legacy/                    The original static site
```
