// Auth routes: Google OAuth, current session, logout.

import { Router } from "express";
import * as controller from "./auth.controller.js";

export const authRoutes = Router();

authRoutes.get("/google/start", controller.startGoogle);
authRoutes.get("/google/callback", controller.googleCallback);
authRoutes.get("/me", controller.me);
authRoutes.post("/logout", controller.logout);
