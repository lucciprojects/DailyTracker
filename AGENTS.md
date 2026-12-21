# AGENTS.md — Internal structure map (canonical for agents)

> **Rule for every agent:** this file is the single source of truth for the repository layout.
> **Whenever you add, rename, move, or delete a file or folder, you MUST update this file in the same change.**
> If a new dependency, script, or deployment step is introduced, also update `docs/SETUP.md`.
> Do not finish a task with the structure and this document out of sync.

## Current state

The core MVP is implemented (Express API + React/Vite web + MySQL schema/migration + two game parsers). Some planned-but-not-yet-built endpoints remain listed below as **not implemented**; do not remove their placeholder files without a structural update here.

## Repository tree

```text
DailyTracker/
├─ package.json                              # Root npm-workspaces manifest and orchestration scripts
├─ tsconfig.base.json                        # Shared TypeScript compiler options
├─ .env.example                              # Template for local environment variables
├─ docker-compose.yml                        # Local MySQL 8 service for development
├─ .gitignore                                # Ignore node_modules, .env, build output
├─ README.md                                 # Human-facing overview and quick links
├─ AGENTS.md                                 # THIS FILE — canonical structure map for agents
├─ docs/
│  └─ SETUP.md                               # Machine setup, local run, and hosting options
├─ apps/
│  ├─ server/                                # Express + tsx API (Node/TypeScript/MySQL)
│  │  ├─ package.json                        # Server dependencies and scripts (dev/migrate/test)
│  │  ├─ tsconfig.json                       # Server TS config extending the base
│  │  ├─ vitest.config.ts                    # Test runner configuration
│  │  └─ src/
│  │     ├─ index.ts                         # Bootstrap: load env, create app, start listener
│  │     ├─ app.ts                           # Express app assembly: middleware + route mounting
│  │     ├─ config/env.ts                    # Validate/export env vars (port, DB, web origin)
│  │     ├─ db/
│  │     │  ├─ pool.ts                       # mysql2/promise connection pool
│  │     │  ├─ migrate.ts                    # Applies migrations/*.sql in order
│  │     │  └─ migrations/001_initial.sql    # Initial tables and indexes
│  │     ├─ modules/
│  │     │  ├─ auth/
│  │     │  │  ├─ auth.routes.ts             # Google OAuth start/callback, me, logout
│  │     │  │  ├─ auth.controller.ts         # HTTP layer for auth
│  │     │  │  ├─ auth.service.ts            # Google OAuth flow + session cookie helpers
│  │     │  │  └─ auth.repo.ts               # SQL for sessions
│  │     │  ├─ games/
│  │     │  │  ├─ types.ts                   # Parser/detection/result types
│  │     │  │  ├─ catalog.ts                 # Built-in game catalog and metadata
│  │     │  │  ├─ registry.ts                # Slug -> definition map and paste detection
│  │     │  │  ├─ parsers/
│  │     │  │  │  ├─ wordle.ts               # Wordle identify() + parse()
│  │     │  │  │  ├─ connections.ts          # Connections identify() + parse()
│  │     │  │  │  ├─ maptap.ts               # MapTap identify() + parse()
│  │     │  │  │  ├─ krillion.ts             # Krillion identify() + parse()
│  │     │  │  │  ├─ catfish.ts              # Catfish identify() + parse()
│  │     │  │  │  ├─ jetish.ts               # Jetish (Plain) identify() + parse()
│  │     │  │  │  ├─ ball360.ts              # Ball 360 identify() + parse()
│  │     │  │  │  ├─ farflung.ts             # Farflung identify() + parse()
│  │     │  │  │  ├─ daily360.ts             # Daily 360 identify() + parse()
│  │     │  │  │  └─ dailydozen.ts           # Daily Dozen identify() + parse()
│  │     │  │  └─ games.routes.ts            # GET /api/games catalog endpoint
│  │     │  ├─ members/
│  │     │  │  ├─ members.repo.ts            # SQL for Google-linked member accounts
│  │     │  │  └─ members.service.ts         # Member lookups + Google upsert
│  │     │  ├─ groups/
│  │     │  │  ├─ groups.routes.ts           # Group create/join/detail/config routes
│  │     │  │  ├─ groups.controller.ts       # HTTP layer for groups
│  │     │  │  ├─ groups.service.ts          # Hex generation, owner assignment, transactions
│  │     │  │  ├─ groups.repo.ts             # SQL for groups (incl. owner FK)
│  │     │  │  ├─ membership.repo.ts         # SQL for group_members (join/soft-remove/nickname)
│  │     │  │  ├─ group-games.repo.ts        # SQL for per-group enabled games
│  │     │  │  ├─ group-scores.repo.ts       # SQL joins for timelines/aggregates/leaderboards
│  │     │  │  └─ groups.schema.ts           # Zod schemas for group requests
│  │     │  ├─ scores/
│  │     │  │  ├─ scores.routes.ts           # Preview/detect, upsert, personal history routes
│  │     │  │  ├─ scores.controller.ts       # HTTP layer for scores
│  │     │  │  ├─ scores.service.ts          # Detect -> parse -> reject/upsert flow
│  │     │  │  ├─ scores.repo.ts             # SQL for member-centric score_entries
│  │     │  │  └─ scores.schema.ts           # Zod schemas for paste/upload requests
│  │     │  └─ messages/
│  │     │     ├─ messages.routes.ts         # Chat list/create routes
│  │     │     ├─ messages.controller.ts     # HTTP layer for chat
│  │     │     ├─ messages.service.ts        # Chat logic and membership checks
│  │     │     ├─ messages.repo.ts           # SQL for group-scoped messages
│  │     │     └─ messages.schema.ts         # Zod schemas for chat requests
│  │     ├─ middleware/
│  │     │  ├─ error.ts                      # Central error -> HTTP response mapping
│  │     │  ├─ validate.ts                   # Zod request-validation middleware
│  │     │  └─ member.ts                     # Session auth + membership/owner guards
│  │     └─ types/express.d.ts               # Express Request augmentation for req.member
│  │  └─ tests/
│  │     ├─ parsers/wordle.test.ts          # Wordle detection/parse tests
│  │     ├─ parsers/connections.test.ts     # Connections detection/parse tests
│  │     ├─ routes/groups.test.ts           # Group create/join/owner-config tests
│  │     └─ routes/scores.test.ts           # Parse rejection, upsert and backfill tests
│  └─ web/                                  # Vite + React website
│     ├─ package.json                       # Vite + React dependencies and scripts
│     ├─ tsconfig.json                      # Web TS config (DOM/JSX)
│     ├─ vite.config.ts                     # Dev proxy /api -> server, deploy base path
│     ├─ index.html                         # Vite entry HTML
│     └─ src/
│        ├─ main.tsx                        # React root render
│        ├─ App.tsx                         # Router and top-level layout
│        ├─ api/client.ts                   # Typed fetch wrapper using shared DTOs
│        ├─ pages/
│        │  ├─ CreateGroup.tsx              # Create a group; becomes owner
│        │  ├─ JoinGroup.tsx                # Join with hex code
│        │  ├─ GroupHome.tsx                # Timeline, stats, rankings, chat tabs
│        │  ├─ GroupSettings.tsx            # Owner-only game configuration
│        │  └─ MyScores.tsx                 # Personal cross-group score history
│        ├─ components/
│        │  ├─ PasteForm.tsx                # Paste input, detect preview, upload
│        │  ├─ ScoreCard.tsx                # One score's raw paste + parsed detail
│        │  ├─ DayTimeline.tsx              # Day-by-day list of submitted scores
│        │  ├─ Leaderboard.tsx              # Day/week/all-time rankings
│        │  ├─ ChatPanel.tsx                # Group chat messages
│        │  ├─ GamePicker.tsx               # Owner UI for enabled games
│        │  └─ MemberList.tsx               # Group members and nickname/remove controls
│        ├─ hooks/
│        │  ├─ useMember.ts                 # Browser token + current member state
│        │  ├─ useGroup.ts                  # Group detail/config state
│        │  ├─ useScores.ts                 # Score fetch/submit state
│        │  └─ useMessages.ts               # Chat fetch/send state
│        └─ styles/global.css               # Global styles/theme
└─ packages/shared/                        # Types shared by server and web
   ├─ package.json                          # Shared package manifest
   ├─ tsconfig.json                         # Shared TS config
   └─ src/
      ├─ index.ts                           # Barrel re-exports
      ├─ entities.ts                        # Member/Group/ScoreEntry/Message shapes
      ├─ games.ts                           # Game catalog/detection/period types
      └─ api.ts                             # Request/response DTOs for every endpoint
```

## Why the structure is shaped this way

- **npm workspaces monorepo** (`apps/*`, `packages/*`): one `npm install`, one `npm run dev`, but separate deployable units for API and website. Shared code stays in one place instead of being copied.
- **`apps/server` uses `tsx`**, so development has no build/watch-compile step; production can still run TypeScript through `tsx`. Route/controller/service/repo/schema layering keeps HTTP concerns out of SQL and business logic, which makes both easy to test in isolation.
- **Domain modules** (`games`, `members`, `groups`, `scores`, `messages`) mirror the product concepts. Adding a feature means touching one module folder, not scattered files.
- **One parser file per game** in `modules/games/parsers/`. Game formats change independently, so each parser can be edited/replaced without touching the registry or other games.
- **`packages/shared`** is the contract between server and browser. Request/response DTOs live here so the frontend cannot silently drift from the API.
- **`apps/web`** is a Vite SPA with a dev proxy to Express. Pages/components/hooks split routing, presentation, and data fetching. It can be deployed as static files even though the API cannot.
- **`db/migrations`** are plain SQL applied by `db/migrate.ts`. Schema history is reviewable and repeatable; no ORM magic obscures indexes or constraints.
- **`docs/SETUP.md`** is separate from this file because it is for the human owner (machine setup + hosting), while this file is optimized for agents scanning the codebase quickly.

## Data model and invariants (settled decisions)

- `members` — Google account: `id`, `google_sub UNIQUE`, `email UNIQUE`, `display_name`, `avatar_url NULL`, `created_at`.
- `sessions` — login session: `id` (random token), `member_id FK -> members`, `created_at`, `expires_at`. Session id is stored in an `httpOnly` cookie.
- `groups` — `id`, `hex_code UNIQUE`, `name`, `owner_member_id FK -> members(id)`, `created_at`. The owner is a FK on the group, **not** a role column on the membership.
- `group_members` — join table: `PK(group_id, member_id)`, `nickname NULL` (per-group override), `joined_at`, `left_at NULL` (soft removal). One member can join many groups; one person can own one group and be a plain member of another.
- **Owner invariant:** the group's `owner_member_id` must also have an active (`left_at IS NULL`) `group_members` row. Enforce in the create-group transaction. An owner cannot be removed from their own group until ownership is transferred.
- `group_games` — `PK(group_id, game_slug)`, `is_active`, `sort_order`. Built-in catalog only; the registry is the source of truth for supported games.
- `score_entries` — **member-centric**: `id`, `member_id FK`, `game_slug`, `play_date`, `raw_paste NOT NULL` (verbatim upload), `parsed_json NOT NULL`, `score_value DECIMAL(10,2) NOT NULL`, `created_at`, `updated_at`, `UNIQUE(member_id, game_slug, play_date)`. **No `group_id` and no FK to `group_members`.**
- `messages` — group-scoped chat: `id`, `group_id`, `member_id`, `body`, `created_at`, `FK (group_id, member_id) -> group_members(group_id, member_id)`.

Key indexes to preserve:

- `score_entries`: `UNIQUE(member_id, game_slug, play_date)`, `(game_slug, play_date, member_id, score_value)`, `(member_id, play_date)`.
- `group_members`: `PK(group_id, member_id)`, `(member_id, group_id, left_at)`.
- `group_games`: `(group_id, is_active, sort_order)`.
- `messages`: `(group_id, created_at DESC, id DESC)`.
- `groups`: `UNIQUE(hex_code)`; `members`: `UNIQUE(client_token)`.

## Product behaviors encoded in the design

- Upload once → the score appears in **every group** the member is in via the `group_members` join; no row copying. Joining a new group backfills the member's existing history automatically.
- Each group's `group_games` only controls **display/rankings**; it does not restrict storage of a member's scores.
- Auth: Google OAuth login; server session cookie identifies the member. Nickname is resolved as `COALESCE(group_members.nickname, members.display_name)`.
- Paste handling: `identify()` selects a game (with ambiguity/override), `parse()` must succeed or the upload is rejected with `422 UNPARSEABLE_PASTE`. Store the **exact** paste verbatim; normalize only a copy used for matching.
- Stats: daily view is the raw `score_value` for a date; weekly/all-time use `AVG(score_value)`. Ranking direction comes from the catalog flag `lowerIsBetter`.

## API surface

Implemented:

- `GET /api/auth/google/start` — begin Google OAuth.
- `GET /api/auth/google/callback` — OAuth callback; creates session.
- `GET /api/auth/me` — current logged-in member.
- `POST /api/auth/logout` — clear session.
- `GET /api/games` — built-in catalog.
- `POST /api/scores/preview` — detect candidates from a paste without saving.
- `POST /api/scores` — upsert a score (`gameSlug` optional when detected).
- `GET /api/members/me/scores` — personal history across all groups.
- `POST /api/groups` — create group + owner membership.
- `POST /api/groups/join` — join by hex code.
- `GET /api/groups/mine` — groups the logged-in member belongs to.
- `GET /api/groups/:hex` — group detail, active games, members, viewer role.
- `PUT /api/groups/:hex/games` — owner only; enabled games/order.
- `GET /api/groups/:hex/scores` — group timeline (day/week/all filtering).
- `GET /api/groups/:hex/leaderboard` — rankings by game and period.
- `GET/POST /api/groups/:hex/messages` — group chat.

Not implemented yet (placeholders/routes reserved):

- `PATCH /api/groups/:hex/members/:memberId/nickname` — owner/self nickname edit or clear.
- `DELETE /api/groups/:hex/members/:memberId` — owner-only soft removal.

## Agent conventions / do-not-break rules

1. Update **`AGENTS.md`** for every structural change, in the same change.
2. Update **`docs/SETUP.md`** when dependencies, scripts, env vars, or deployment steps change.
3. Keep changes small and readable. Prefer simple code over abstractions.
4. Never add `group_id` to `score_entries`; scores belong to members.
5. Never hard-delete a `group_members` row with an owner still attached; soft-remove with `left_at`.
6. Keep one game per parser file; register new games in `catalog.ts`/`registry.ts`.
7. Validate all request bodies with the module's `*.schema.ts` (zod).
8. Map domain errors in `middleware/error.ts`; do not scatter `res.status(...)` through services.
9. Store `raw_paste` exactly as received; only normalize a temporary copy for parsing.
