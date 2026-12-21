// Loads the root .env file and exposes the settings the server needs.

import { config } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(here, "../../../../.env") });

const pick = (name: string, fallback: string): string =>
  process.env[name] || fallback;

export const env = {
  port: Number(pick("PORT", "3000")),
  webOrigin: pick("WEB_ORIGIN", "http://localhost:5173"),
  db: {
    host: pick("DB_HOST", "127.0.0.1"),
    port: Number(pick("DB_PORT", "3306")),
    name: pick("DB_NAME", "dailytracker"),
    user: pick("DB_USER", "dailytracker"),
    password: pick("DB_PASSWORD", "dailytracker"),
  },
  google: {
    clientId: pick("GOOGLE_CLIENT_ID", ""),
    clientSecret: pick("GOOGLE_CLIENT_SECRET", ""),
    callbackUrl: pick(
      "GOOGLE_CALLBACK_URL",
      "http://localhost:3000/api/auth/google/callback",
    ),
  },
  sessionSecret: pick("SESSION_SECRET", "dev-session-secret-change-me"),
};
