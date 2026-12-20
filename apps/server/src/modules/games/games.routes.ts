// Catalog route so the website and owner settings know which games exist.

import { Router } from "express";
import { gameInfo } from "./catalog.js";

export const gamesRoutes = Router();

gamesRoutes.get("/", (_req, res) => {
  res.json({ games: gameInfo });
});
