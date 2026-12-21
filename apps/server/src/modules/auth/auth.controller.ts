// HTTP layer for Google login/logout and current user.

import type { NextFunction, Request, Response } from "express";
import { env } from "../../config/env.js";
import * as service from "./auth.service.js";

export function startGoogle(_req: Request, res: Response): void {
  try {
    res.redirect(service.googleAuthUrl());
  } catch {
    res.redirect(`${env.webOrigin}/#/login?error=google_not_configured`);
  }
}

export async function googleCallback(
  req: Request,
  res: Response,
  _next: NextFunction,
): Promise<void> {
  try {
    const code = typeof req.query.code === "string" ? req.query.code : "";
    const member = await service.loginWithGoogle(code);
    await service.createSession(res, member.id);
    res.redirect(`${env.webOrigin}/#/groups`);
  } catch {
    res.redirect(`${env.webOrigin}/#/login?error=login_failed`);
  }
}

export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const member = await service.memberFromRequest(req);
    res.json({ member: member ?? null });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await service.logout(req, res);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
