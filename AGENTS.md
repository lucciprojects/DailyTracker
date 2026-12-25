# AGENTS.md — Internal structure map (canonical for agents)

> **Rule for every agent:** this file is the single source of truth for the repository layout.
> **Whenever you add, rename, move, or delete a file or folder, you MUST update this file in the same change.**
> If a new dependency, script, or deployment step is introduced, also update `docs/SETUP.md`.
> Do not finish a task with the structure and this document out of sync.

## Current state

Battle (repo: DailyTracker) is a static React/Vite web app backed by Supabase (Postgres + Auth + RLS). There is no custom Express API server. Game parsing happens in `packages/shared` and runs in the browser. Home (`/home`) is the default landing: paste scores, play links, today's scores, and weekly/all-time averages.

## Repository tree

```text
DailyTracker/
├─ package.json                              # Root npm-workspaces manifest and scripts (dev/build/typecheck)
├─ tsconfig.base.json                        # Shared TypeScript compiler options
├─ .env.example                              # Template for Vite/Supabase env vars
├─ .gitignore                                # Ignore node_modules, .env, build output
├─ README.md                                 # Human-facing overview and quick start
├─ AGENTS.md                                 # THIS FILE — canonical structure map for agents
├─ docs/
│  └─ SETUP.md                               # Supabase/Google/GitHub Pages setup
├─ supabase/
│  └─ migrations/
│     ├─ 001_init.sql                        # Postgres schema, RLS policies, RPC (create_group/join_group)
│     ├─ 002_defaults_and_transfer.sql      # Default games on create + transfer_group_owner RPC
│     └─ 003_hidden_games.sql               # profiles.hidden_game_slugs for home-page game visibility
├─ apps/
│  └─ web/                                   # Vite + React SPA (GitHub Pages)
│     ├─ package.json                        # Web dependencies and scripts
│     ├─ tsconfig.json                       # Web TS config (DOM/JSX)
│     ├─ vite.config.ts                      # Vite config (base '/')
│     ├─ index.html                          # Vite entry HTML
│     ├─ public/
│     │  ├─ CNAME                            # Custom domain for GitHub Pages (battle.podu.dev)
│     │  ├─ logo.svg                         # Battle logo (source)
│     │  ├─ logo-512.png                     # Logo PNG for OAuth/app use
│     │  └─ logo-120.png                     # Small logo PNG
│     └─ src/
│        ├─ main.tsx                         # React root render
│        ├─ App.tsx                          # Router, auth gate, tabbed shell
│        ├─ lib/
│        │  ├─ supabase.ts                   # Supabase client (VITE_SUPABASE_URL/ANON_KEY)
│        │  └─ theme.ts                      # Theme preference helpers (resolve/apply/persist/sync, system mode)
│        ├─ api/client.ts                    # Supabase-backed API layer (keeps UI calls simple)
│        ├─ pages/
│        │  ├─ Login.tsx                     # Google sign-in via Supabase OAuth
│        │  ├─ Home.tsx                      # Default landing: averages, paste/upload, per-game cards
│        │  ├─ GroupsList.tsx                # Your groups list + create/join
│        │  ├─ GroupHome.tsx                 # Group hero, game cards, Today/Week/All, scores, chat
│        │  ├─ GroupSettings.tsx             # Owner-only group settings (name/games/members)
│        │  ├─ Settings.tsx                  # Personal settings (appearance + hide/show home games)
│        │  ├─ CreateGroup.tsx               # Legacy redirect to /groups
│        │  ├─ JoinGroup.tsx                 # Legacy redirect to /groups
│        │  ├─ Privacy.tsx                   # Privacy policy page
│        │  └─ Terms.tsx                     # Terms of service page
│        ├─ components/
│        │  ├─ PasteForm.tsx                 # Paste input, detect preview, upload
│        │  ├─ ScoreCard.tsx                 # One score's raw paste + parsed detail
│        │  ├─ DayTimeline.tsx               # Day-by-day list of submitted scores
│        │  ├─ Leaderboard.tsx               # Rankings by game and period
│        │  ├─ ChatPanel.tsx                 # Group chat messages
│        │  ├─ GamePicker.tsx                # Owner UI for enabled games
│        │  └─ MemberList.tsx                # Group members
│        ├─ hooks/
│        │  ├─ useMember.ts                  # Supabase auth session/member state
│        │  ├─ useGroup.ts                   # Group detail/config state
│        │  ├─ useScores.ts                  # Score fetch/submit state
│        │  └─ useMessages.ts                # Chat fetch/send state
│        └─ styles/global.css                # Global styles and theme variables (dark + light)
└─ packages/shared/                          # Types + game parsing shared by the web app
   ├─ package.json                           # Shared package manifest
   ├─ tsconfig.json                          # Shared TS config
   └─ src/
      ├─ index.ts                            # Barrel re-exports
      ├─ entities.ts                         # Member/Group/ScoreEntry/Message shapes
      ├─ games.ts                            # GameInfo/DetectionCandidate/Period types
      ├─ api.ts                              # (legacy DTO types; UI mostly uses api/client + entities)
      └─ games/
         ├─ types.ts                         # Parser result/definition/error types
         ├─ catalog.ts                       # Built-in game catalog and metadata
         ├─ registry.ts                      # Slug -> definition map and paste detection
         └─ parsers/
            ├─ wordle.ts                     # Wordle identify() + parse()
            ├─ connections.ts                # Connections identify() + parse()
            ├─ maptap.ts                     # MapTap identify() + parse()
            ├─ krillion.ts                   # Krillion identify() + parse()
            ├─ catfish.ts                    # Catfish identify() + parse()
            ├─ jetish.ts                     # Jetish (Plain) identify() + parse()
            ├─ ball360.ts                    # Ball 360 identify() + parse()
            ├─ farflung.ts                   # Farflung identify() + parse()
            ├─ daily360.ts                   # Daily 360 identify() + parse()
            └─ dailydozen.ts                 # Daily Dozen identify() + parse()
```

## Why the structure is shaped this way

- **Static frontend + Supabase**: no always-on custom API server to host; GitHub Pages serves the web app.
- **`packages/shared/src/games`**: game parsing/detection is pure TypeScript and runs in the browser; one parser file per game.
- **`apps/web/src/api/client.ts`**: isolates Supabase queries/RPC calls behind a small API surface so pages stay simple.
- **`supabase/migrations`**: schema, RLS, and RPC are versioned SQL.

## Data model and invariants (Supabase/Postgres)

- `profiles` — linked to `auth.users`: `id uuid` (auth user id), `email`, `display_name`, `avatar_url`, `hidden_game_slugs text[]` (default empty = show all), `created_at`. Created by trigger on auth user insert.
- `groups` — `id bigint identity`, `hex_code unique`, `name`, `owner_member_id uuid -> profiles(id)`, `created_at`.
- `group_members` — join table: `PK(group_id, member_id)`, `nickname`, `joined_at`, `left_at NULL` (soft removal). Owner must remain an active member (enforced by app/RPC flow; do not hard-delete owner membership).
- `group_games` — `PK(group_id, game_slug)`, `is_active`, `sort_order`. Catalog is source of truth for supported games.
- `score_entries` — **member-centric**: `id`, `member_id uuid`, `game_slug`, `play_date`, `raw_paste` (exact/verbatim), `parsed_json`, `score_value numeric(10,2)`, timestamps, `UNIQUE(member_id, game_slug, play_date)`. **No `group_id`.**
- `messages` — group-scoped chat: `id`, `group_id`, `member_id`, `body`, `created_at`, FK `(group_id, member_id) -> group_members`.

Key behaviors:
- Upload once -> score appears in every group the member belongs to (via membership join/RLS), no row copying.
- Each group's `group_games` controls display/rankings, not storage.
- Personal home-page visibility is stored in `profiles.hidden_game_slugs` (empty = show all). Not group-scoped.
- Auth: Supabase Google OAuth. Display name comes from auth profile metadata / `profiles`.
- Paste handling: `detect()` selects candidate(s), `parseWith()` must succeed or upload is rejected. Store `raw_paste` verbatim.
- Rankings: day/week/all use AVG(score_value) in the UI leaderboard; direction from `lowerIsBetter`.

## Supabase RPC / access

- `create_group(p_name text)` — creates group + owner membership atomically; seeds default games (`wordle`, `krillion`); returns group.
- `join_group(p_hex text)` — joins/reactivates membership by group code; returns group.
- `transfer_group_owner(p_hex text, p_new_owner uuid)` — owner-only ownership transfer to an active member.
- RLS policies restrict reads/writes to own data or active group members; owners manage `group_games`.

## Agent conventions / do-not-break rules

1. Update **`AGENTS.md`** for every structural change, in the same change.
2. Update **`docs/SETUP.md`** when dependencies, scripts, env vars, or deployment steps change.
3. Keep changes small and readable. Prefer simple code over abstractions.
4. Never add `group_id` to `score_entries`; scores belong to members.
5. Never hard-delete a `group_members` row with an owner still attached; soft-remove with `left_at`.
6. Keep one game per parser file; register new games in `packages/shared/src/games/catalog.ts` (and registry/types only if needed).
7. Store `raw_paste` exactly as received; only normalize a temporary copy for parsing.
8. Keep Supabase RLS/RPC safe when changing schema or access patterns.
