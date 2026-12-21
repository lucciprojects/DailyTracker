// Builds the Express app: JSON, CORS, a health check, and error handling.

import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { gamesRoutes } from "./modules/games/games.routes.js";
import { groupsRoutes } from "./modules/groups/groups.routes.js";
import { messagesRoutes } from "./modules/messages/messages.routes.js";
import { memberScoresRoutes, scoresRoutes } from "./modules/scores/scores.routes.js";
import { errorHandler, notFound } from "./middleware/error.js";

export const app = express();

app.use(cors({ origin: env.webOrigin, credentials: true }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/games", gamesRoutes);
app.use("/api/groups", groupsRoutes);
app.use("/api/scores", scoresRoutes);
app.use("/api/members", memberScoresRoutes);
app.use("/api/groups", messagesRoutes);

app.use(notFound);
app.use(errorHandler);
