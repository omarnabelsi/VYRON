# VYRON Startup Platform (Nuxt 3)

VYRON is a premium gaming storefront built as a startup-level product:

- Landing-first experience with cinematic visuals
- Full store flow with animated AAA hero and recommendations
- Real authentication and persistent user library with Supabase
- Optimized image delivery through Nuxt Image
- Production-ready deployment path for Netlify

## Tech Stack

- Nuxt 3
- Supabase (`@supabase/supabase-js`) for auth + database
- Nuxt Image (`@nuxt/image`) for image optimization

## Project Routes

- `/` startup landing page
- `/store` main game store experience
- `/library` saved user games
- `/game/[id]` game detail page
- `/login` sign in
- `/signup` sign up
- `/profile` user profile + library overview
- `/admin` admin dashboard overview
- `/admin/games` games management
- `/admin/users` user management
- `/admin/analytics` analytics dashboard
- `/admin/settings` platform settings

## Supabase Setup

1. Create a new Supabase project.
2. Open SQL Editor in Supabase.
3. Run the SQL in `supabase/schema.sql`.
4. In Authentication settings:
	 - Enable Email/Password provider
	 - Optional: enable/disable email confirmation based on your preferred UX

## Environment Variables

Copy `.env.example` to `.env` and fill values:

```bash
NUXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NUXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Netlify Deployment

1. Push this repo to GitHub.
2. Import project in Netlify.
3. Build settings:
	- Build command: `npm run build`
	- Publish directory: `dist`
4. Set Environment Variables in Netlify project settings:
	- `NUXT_PUBLIC_SUPABASE_URL`
	- `NUXT_PUBLIC_SUPABASE_ANON_KEY`
5. Deploy.

Netlify config is included in `netlify.toml`.

## Optional Multi-Platform Deploy

If you deploy to another Nitro target, set `NITRO_PRESET` in environment variables.

Examples:

- `NITRO_PRESET=netlify`
- `NITRO_PRESET=vercel`
- `NITRO_PRESET=node-server`

## Data Model

- `public.profiles`
	- `id` (uuid, references `auth.users`)
	- `username`
	- `email`
	- timestamps
- `public.user_library`
	- `user_id`
	- `game_id`
	- `created_at`
- `public.games`
	- catalog table used by admin CRUD
- `public.platform_settings`
	- singleton table for dashboard settings
- `public.admin_activity`
	- timeline events for admin feed and notifications

## Admin Setup

1. Re-run `supabase/schema.sql` in your Supabase SQL Editor to create admin tables and policies.
2. Create your first user from `/signup`.
3. In Supabase SQL Editor, promote that user to admin:

```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```

4. Sign in again and open `/admin`.

## Admin Test Account (Mock Mode)

If Supabase is not configured, the app falls back to mock authentication.

- Email: `omar@vyron.gg`
- Password: `123123`
- Role: `admin`

You can use this account to sign in and test the full admin dashboard locally.

## Notes

- All app images now use `NuxtImg` with:
	- `format="webp"`
	- `quality="90"`
	- `placeholder="blur"`
- If Supabase env vars are missing, auth/library features show a clear config error.
