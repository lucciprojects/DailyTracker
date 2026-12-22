# Battle

Paste your daily game scores once, track your own stats, and compare with friends in groups.

## Stack

- **Frontend:** React + Vite (static, GitHub Pages + custom domain)
- **Backend:** Supabase (Postgres + Auth + RLS)
- **Shared:** TypeScript types + game parsers

## Quick start

1. Create a Supabase project and run `supabase/migrations/001_init.sql`.
2. Enable Google auth in Supabase (Authentication -> Providers -> Google).
3. Copy `.env.example` to `.env` and set your Supabase URL + anon key.
4. Install and run:

```bash
npm install
npm run dev
```

See [docs/SETUP.md](docs/SETUP.md) for full setup (Supabase, Google OAuth, GitHub Pages, custom domain).
