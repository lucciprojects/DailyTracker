// Google OAuth flow and session cookie helpers.

import { randomBytes } from "node:crypto";
import type { Request, Response } from "express";
import type { Member } from "@dailytracker/shared";
import { env } from "../../config/env.js";
import { AppError } from "../../middleware/error.js";
import * as members from "../members/members.service.js";
import * as repo from "./auth.repo.js";

const COOKIE = "dt_session";
const SESSION_DAYS = 30;

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: env.webOrigin.startsWith("https://"),
  path: "/",
};

export function getSessionId(req: Request): string | undefined {
  const header = req.headers.cookie ?? "";
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === COOKIE) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

export function googleAuthUrl(): string {
  if (!env.google.clientId) {
    throw new AppError(500, "GOOGLE_NOT_CONFIGURED", "Set GOOGLE_CLIENT_ID in .env");
  }
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", env.google.clientId);
  url.searchParams.set("redirect_uri", env.google.callbackUrl);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

type GoogleToken = { access_token?: string; error?: string };
type GoogleProfile = {
  sub?: string;
  email?: string;
  name?: string;
  picture?: string;
};

async function exchangeCode(code: string): Promise<GoogleProfile> {
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.google.clientId,
      client_secret: env.google.clientSecret,
      redirect_uri: env.google.callbackUrl,
      grant_type: "authorization_code",
    }),
  });
  const token = (await tokenRes.json()) as GoogleToken;
  if (!token.access_token) {
    throw new AppError(401, "GOOGLE_AUTH_FAILED", "Google login failed");
  }

  const profileRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { authorization: `Bearer ${token.access_token}` },
  });
  return (await profileRes.json()) as GoogleProfile;
}

export async function loginWithGoogle(code: string): Promise<Member> {
  const profile = await exchangeCode(code);
  if (!profile.sub || !profile.email) {
    throw new AppError(401, "GOOGLE_AUTH_FAILED", "Google account missing email");
  }
  return members.upsertGoogle({
    googleSub: profile.sub,
    email: profile.email,
    displayName: profile.name || profile.email.split("@")[0] || "Player",
    avatarUrl: profile.picture ?? null,
  });
}

export async function createSession(res: Response, memberId: number): Promise<void> {
  const id = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await repo.createSession(id, memberId, expiresAt);
  res.cookie(COOKIE, id, { ...cookieOptions, expires: expiresAt });
}

export async function memberFromRequest(req: Request): Promise<Member | undefined> {
  const sessionId = getSessionId(req);
  if (!sessionId) return undefined;
  const memberId = await repo.findMemberId(sessionId);
  if (!memberId) return undefined;
  return members.getById(memberId);
}

export async function logout(req: Request, res: Response): Promise<void> {
  const sessionId = getSessionId(req);
  if (sessionId) await repo.deleteSession(sessionId);
  res.clearCookie(COOKIE, cookieOptions);
}
