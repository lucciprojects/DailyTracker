# DailyTracker

A website for pasting daily game results once and seeing them appear in every group you belong to, with friend rankings and group chat.

**Stack:** Node.js + TypeScript, Express, `tsx`, MySQL 8, React + Vite, npm workspaces.

## Current status

The repository is a **scaffold**: the folder structure exists and every file contains a single comment explaining its future purpose. There is no working application code yet. Implementation comes next.

## Documents

- [`AGENTS.md`](./AGENTS.md) — canonical structure map for coding agents. **Must be updated whenever the file/folder layout changes.**
- [`docs/SETUP.md`](./docs/SETUP.md) — how to configure your machine, run MySQL/npm locally, and options for hosting the site for free.

## Planned quick start (after implementation)

```bash
npm install
cp .env.example .env
npm run db:up
npm run db:migrate
npm run dev
```

- Web: <http://localhost:5173>
- API: <http://localhost:3000/api>

See `docs/SETUP.md` for OS-specific installation steps and deployment notes.
