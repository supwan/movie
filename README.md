# Reelog

A film diary: log the films you've watched, rate them in half stars, like them, review them, and keep a watchlist.

**Stack:** Next.js 16 (App Router) · shadcn/ui (Base UI) · Cloudflare D1 via Drizzle ORM · Better Auth · deployed to Cloudflare Workers with OpenNext. Film data comes from [TMDB](https://www.themoviedb.org).

## Features

- Email/password accounts with usernames (sign in with either)
- Search TMDB and browse this week's trending films
- Film pages: details, cast, community rating histogram and average, reviews
- Per film: mark watched, ½–5★ rating (click your current rating again to clear it), like, watchlist, review and watch date
- Profiles at `/u/<username>`: films (sorted by recent, rating or title), reviews, likes, watchlist and stats
- Recent activity from every member on the home page

## Setup

```bash
npm install
cp .dev.vars.example .dev.vars
```

Fill in `.dev.vars`:

- `BETTER_AUTH_SECRET`: any long random string (`openssl rand -base64 32`)
- `TMDB_API_KEY`: from https://www.themoviedb.org/settings/api. The v4 "API Read Access Token" and the v3 "API Key" both work.

Create the local D1 database and run the app:

```bash
npm run db:migrate:local
npm run dev
```

Open http://localhost:3000. `next dev` talks to a local D1 (Miniflare) through `initOpenNextCloudflareForDev()` in `next.config.ts`.

To try the production build in the Workers runtime locally, run `npm run preview` (served on http://localhost:8787).

## Deploy to Cloudflare

```bash
npx wrangler login
npx wrangler d1 create reelog          # copy the database_id into wrangler.jsonc
npm run db:migrate:remote
npx wrangler secret put BETTER_AUTH_SECRET
npx wrangler secret put TMDB_API_KEY
```

In `wrangler.jsonc`, set `vars.BETTER_AUTH_URL` to your production URL, for example `https://reelog.<you>.workers.dev`. Better Auth rejects requests from any other origin. Then:

```bash
npm run deploy
```

## Project layout

```
src/
  app/
    actions.ts            server actions: saveLog / deleteLog / setWatchlist
    api/auth/[...all]/    Better Auth handler
    (auth)/sign-in, sign-up
    film/[id]/            film page
    search/               search + trending
    u/[username]/         profile (tabs: films, reviews, likes, watchlist)
  components/             film-actions (log/rate panel), rating-input, stars, poster…
  components/ui/          shadcn components
  db/
    schema.ts             movie, log, watchlist tables
    auth-schema.ts        Better Auth tables (generated)
    index.ts              per-request Drizzle client on the D1 binding
  lib/
    auth.ts               per-request Better Auth instance + getSession()
    tmdb.ts               TMDB client; films are cached into D1 when first logged
    queries.ts            read queries
drizzle/                  SQL migrations (applied by wrangler)
```

## Data model

- `log`: one row per user per film. `rating` is stored in half stars (1 = ½★ … 10 = 5★), and null means watched but not rated. It also holds `liked`, `review` and `watched_on`. Rating, liking or reviewing a film marks it watched and removes it from the watchlist.
- `watchlist`: (user, film) pairs.
- `movie`: a local copy of TMDB metadata, written the first time anyone logs or watchlists a film. Profile and activity pages read only from D1. Film pages fall back to this copy if TMDB is unreachable.

## Changing the schema

```bash
# edit src/db/schema.ts, then
npm run db:generate
npm run db:migrate:local
```

If you add Better Auth plugins, change `src/lib/auth-options.ts` and run `npm run auth:generate` to regenerate `src/db/auth-schema.ts` before running `db:generate`.

## Notes

- `cacheComponents` is turned **off** in `next.config.ts`. `create-next-app` enables it, but OpenNext for Cloudflare doesn't fully support it yet and warns at build time. Every page here is rendered per request.
- Images use `images.unoptimized`, because TMDB already serves pre-sized posters and Next's optimizer would need a Cloudflare Images binding.
- `TMDB_API_BASE` (optional) overrides the TMDB API base URL, which is useful for pointing at a mock in tests.
