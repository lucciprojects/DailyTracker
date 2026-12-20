# Setup Guide

This document covers two things:

1. Getting your computer ready to **run DailyTracker locally**.
2. Options for **hosting it for free**, including what GitHub Pages can and cannot do.

> The scripts referenced below are declared in `package.json`, but the source files are still placeholders. They will work after the implementation phase.

---

## 1. What you need installed

| Tool | Why | Recommended version |
|---|---|---|
| Node.js + npm | Runs the Express API and Vite build tooling | Node 22 LTS (Node 20+ also works), npm 10+ |
| Docker Desktop (or local MySQL 8) | Hosts the MySQL database | MySQL 8.0 |
| Git | Clone/push the repo | Any current version |
| VS Code (optional) | Editor | Any current version |

---

## 2. Install the tools

### macOS

```bash
# Node via nvm (if you don't have it)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
nvm install 22
nvm use 22

# Docker Desktop: download the .dmg from https://www.docker.com/products/docker-desktop/
# Git comes with Xcode Command Line Tools:
xcode-select --install
```

### Linux (Debian/Ubuntu)

```bash
# Node via nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
nvm install 22
nvm use 22

# Docker Engine
sudo apt-get update
sudo apt-get install -y docker.io docker-compose-plugin git
sudo usermod -aG docker $USER   # log out/in afterwards
```

### Windows

1. Install Node 22 LTS from <https://nodejs.org/> (the installer includes npm).
2. Install Git from <https://git-scm.com/download/win>.
3. Install Docker Desktop from <https://www.docker.com/products/docker-desktop/> and enable WSL2 when prompted.
4. Use **PowerShell** or **Windows Terminal** for the commands below.

Verify everything:

```bash
node --version
npm --version
docker --version
git --version
```

---

## 3. Clone the repo and install dependencies

```bash
git clone <your-repo-url>
cd DailyTracker
npm install
cp .env.example .env
```

`npm install` at the **root** installs every workspace (`apps/server`, `apps/web`, `packages/shared`). Do not run `npm install` inside each app.

Open `.env` and adjust values if needed. Defaults are set up to work with the bundled Docker MySQL.

### Environment variables

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | Express API port | `3000` |
| `WEB_ORIGIN` | Allowed browser origin for CORS | `http://localhost:5173` |
| `DB_HOST` | MySQL host | `127.0.0.1` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_NAME` | Database name | `dailytracker` |
| `DB_USER` | App DB user | `dailytracker` |
| `DB_PASSWORD` | App DB password | `dailytracker` |
| `MYSQL_ROOT_PASSWORD` | Root password for the local Docker container | `rootpassword` |
| `VITE_API_BASE_URL` | API base URL the web app calls | `http://localhost:3000/api` |

`.env` is gitignored — never commit real credentials.

---

## 4. Start MySQL

### With Docker (recommended)

```bash
npm run db:up
```

This starts MySQL 8 on port `3306` with a persistent volume (`mysql_data`). To stop it:

```bash
npm run db:down
```

### Without Docker

Install MySQL 8 locally, start the service, then run:

```sql
CREATE DATABASE dailytracker;
CREATE USER 'dailytracker'@'localhost' IDENTIFIED BY 'dailytracker';
GRANT ALL PRIVILEGES ON dailytracker.* TO 'dailytracker'@'localhost';
FLUSH PRIVILEGES;
```

Then make sure `.env` uses `DB_HOST=127.0.0.1` and the same credentials.

---

## 5. Apply the schema and run the app

```bash
npm run db:migrate     # applies db/migrations/*.sql in order
npm run dev            # starts API (tsx watch) and web (vite) together
```

Open:

- Website: <http://localhost:5173>
- API base: <http://localhost:3000/api>

### Useful scripts

| Command | What it does |
|---|---|
| `npm run dev` | Runs API and web concurrently |
| `npm run dev:server` | API only |
| `npm run dev:web` | Web only |
| `npm run db:migrate` | Apply SQL migrations |
| `npm run db:up` / `npm run db:down` | Start/stop Docker MySQL |
| `npm run typecheck` | Type-check every workspace |
| `npm test` | Run server tests (Vitest) |
| `npm run build` | Build the web app for deployment |

---

## 6. Packages that will be used

Installed automatically by `npm install` at the root:

- **Server:** `express`, `mysql2`, `zod`, `dotenv`, `cors`, `tsx`, `vitest`, `supertest`.
- **Web:** `react`, `react-dom`, `react-router-dom`, `vite`, `@vitejs/plugin-react`, `typescript`.
- **Shared:** TypeScript types only (no runtime dependencies).
- **Root:** `concurrently`, `typescript`.

---

## 7. Troubleshooting

- **`ECONNREFUSED 127.0.0.1:3306`** — MySQL isn't running or isn't ready. Run `npm run db:up` and wait for the health check.
- **Port already in use** — change `PORT` (API) or the Vite port, or stop the other process.
- **CORS errors in the browser** — make sure `WEB_ORIGIN` matches the exact URL you open (including port).
- **`tsx: command not found`** — re-run `npm install` at the repo root; do not install per workspace.
- **Emoji pastes render differently** — the app may normalize a copy for parsing but stores the original text verbatim; check the raw paste display first.

---

## 8. Hosting: what GitHub Pages can and cannot do

**GitHub Pages is static-only.** It serves HTML, CSS, and JavaScript files. It **cannot** run Node/Express, cannot connect to MySQL, and cannot run our API. So Pages is great for the React website (`apps/web`) but not for the backend.

You have two pieces to host:

1. **Frontend** — static build output from `apps/web` (`dist/`).
2. **Backend + database** — Express API and a MySQL instance.

### Option A — GitHub Pages + a backend host (recommended starting point)

- Deploy `apps/web/dist` to GitHub Pages (or connect a GitHub Action that runs `npm run build` and publishes `dist`).
- Set `VITE_API_BASE_URL` at build time to your backend URL.
- Host `apps/server` on a Node-friendly service and point it at a MySQL host.
- Enable CORS by setting `WEB_ORIGIN` to your `https://<username>.github.io` URL.

### Option B — Render

- Free-tier Node web services can run Express. Free services **sleep after ~15 minutes of inactivity** and take a short time to wake.
- Check Render's current database offerings: if a free MySQL instance isn't available, pair the API with another MySQL host and set `DB_*` env vars in Render's dashboard.

### Option C — Railway

- Simple GitHub-driven deploys; supports Node services and MySQL add-ons.
- Current free plan is usage-credit based (about $5/month of usage) and services may sleep. Good developer experience, but check today's terms before committing.

### Option D — Vercel / Netlify / Cloudflare Pages

- Excellent free static hosting for the React frontend.
- Serverless functions exist, but our Express app would need adapting to that runtime (Cloudflare Workers in particular needs a different HTTP framework), so this is more work.
- Use an external MySQL provider for data.

### Option E — Fly.io / small VPS

- Fly.io no longer has a general free tier for new accounts (trial only), but is inexpensive.
- A small VPS (for example Hetzner or Oracle Cloud's always-free options) can run Docker Compose with both API and MySQL. Most control, most maintenance.

### MySQL hosting to pair with static frontends

Look at current free/hobby tiers from providers such as PlanetScale (MySQL-compatible), Aiven, or an always-free cloud VM running MySQL. Tiers change often — verify before relying on them.

### Practical recommendation for this project

1. Keep local development exactly as in sections 3–5.
2. When ready to deploy: React build → GitHub Pages (or Netlify/Vercel).
3. Express API → Render or Railway.
4. MySQL → whichever managed host currently offers a free/hobby tier.
5. Set `WEB_ORIGIN`, `DB_*`, and `VITE_API_BASE_URL` in the host dashboards, not in committed files.

Deployment scripts/config (GitHub Actions, render.yaml, etc.) are intentionally **not** in this scaffold. They will be added during implementation and this file will be updated at that time.

---

## 9. Keeping this document current

Per `AGENTS.md`, any agent that changes dependencies, npm scripts, environment variables, folders, or deployment steps must update this file in the same change.
