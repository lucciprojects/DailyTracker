# Setup

Battle runs as a static React app backed by Supabase (Postgres + Google Auth). No server to host.

## 1) Prerequisites

- Node.js 20+
- npm
- A Supabase project
- A Google OAuth client (for Supabase Google provider)

## 2) Supabase setup

1. Create a project at https://supabase.com.
2. In **SQL Editor**, run `supabase/migrations/001_init.sql`.
   - If you already ran 001 before this update, also run `supabase/migrations/002_defaults_and_transfer.sql`.
   - For personal home-page game visibility, also run `supabase/migrations/003_hidden_games.sql`.
3. In **Authentication -> Providers -> Google**, enable Google and paste your Google Client ID/Secret.
4. In **Authentication -> URL Configuration**, set:
   - Site URL: `https://battle.podu.dev` (or `http://localhost:5173` for local)
   - Redirect URLs: add local and production URLs, e.g.
     - `http://localhost:5173`
     - `https://battle.podu.dev`
5. Copy **Project URL** and **anon public key** from Project Settings -> API.

## 3) Google OAuth (for Supabase)

In Google Cloud Console:
- Create OAuth consent screen + OAuth client (Web application).
- Add the Supabase callback URL shown in Supabase's Google provider settings as an authorized redirect URI.
  - It looks like: `https://<project-ref>.supabase.co/auth/v1/callback`
- Put the Google client ID/secret into Supabase (not in this repo).

## 4) Local run

```bash
cp .env.example .env
# set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

Open the local Vite URL.

## 5) GitHub Pages + custom domain deploy

This repo builds with `base: /` and includes `apps/web/public/CNAME` for `battle.podu.dev`.

Manual build:
```bash
npm run build
```

Deploy `apps/web/dist` to GitHub Pages (or use the included GitHub Action).

In GitHub repo settings:
- **Pages -> Custom domain:** `battle.podu.dev`
- Enable **Enforce HTTPS** after DNS/cert is ready

DNS (podu.dev):
- CNAME `battle` -> `lucciprojects.github.io`

Make sure Supabase redirect URLs include `https://battle.podu.dev`.

## 6) Notes

- Scores are member-centric: upload once, appears in every group you belong to.
- Unparseable pastes are rejected.
- Group create/join are atomic Postgres RPC functions (`create_group`, `join_group`).
- Row Level Security policies enforce membership/ownership access.
