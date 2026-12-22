# Setup

DailyTracker runs as a static React app backed by Supabase (Postgres + Google Auth). No server to host.

## 1) Prerequisites

- Node.js 20+
- npm
- A Supabase project
- A Google OAuth client (for Supabase Google provider)

## 2) Supabase setup

1. Create a project at https://supabase.com.
2. In **SQL Editor**, run `supabase/migrations/001_init.sql`.
   - If you already ran 001 before this update, also run `supabase/migrations/002_defaults_and_transfer.sql`.
3. In **Authentication -> Providers -> Google**, enable Google and paste your Google Client ID/Secret.
4. In **Authentication -> URL Configuration**, set:
   - Site URL: `https://<your-github-user>.github.io/DailyTracker/` (or `http://localhost:5173` for local)
   - Redirect URLs: add both local and GitHub Pages URLs, e.g.
     - `http://localhost:5173`
     - `https://<your-github-user>.github.io/DailyTracker/`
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

## 5) GitHub Pages deploy

This repo is set up as a Vite project page (`base: /DailyTracker/` on build).

Manual build:
```bash
npm run build
```
Deploy `apps/web/dist` to GitHub Pages (or use a GitHub Action).

Make sure Supabase redirect URLs include your GitHub Pages URL.

## 6) Notes

- Scores are member-centric: upload once, appears in every group you belong to.
- Unparseable pastes are rejected.
- Group create/join are atomic Postgres RPC functions (`create_group`, `join_group`).
- Row Level Security policies enforce membership/ownership access.
