# DailyTracker

A website for pasting daily game results once and seeing them appear in every group you belong to, with friend rankings and group chat.

**Stack:** Node.js + TypeScript, Express, `tsx`, MySQL 8, React + Vite, npm workspaces.

## Current status

The core app is implemented:

- create/join a group by hex code
- paste Wordle or Connections scores (auto-detected, unparseable pastes rejected)
- scores are stored once per member and show up in every group they belong to
- group timeline, simple leaderboard (day/week/all), and group chat
- owner can enable/disable built-in games for a group

## Quick start

```bash
npm install
cp .env.example .env
# start MySQL (see docs/SETUP.md for Linuxbrew/Docker)
npm run db:migrate
npm run dev
```

- Web: <http://localhost:5173>
- API: <http://localhost:3000/api>

## Documents

- [`AGENTS.md`](./AGENTS.md) — canonical structure map for coding agents. **Must be updated whenever the file/folder layout changes.**
- [`docs/SETUP.md`](./docs/SETUP.md) — how to configure your machine, run MySQL/npm locally, and options for hosting the site for free.

See [`docs/SETUP.md`](./docs/SETUP.md) for OS-specific installation steps and deployment notes.
