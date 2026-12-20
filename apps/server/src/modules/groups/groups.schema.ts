// Request validation for group creation and joining.

import { z } from "zod";

export const createGroupSchema = z.object({
  name: z.string().min(1).max(120),
  displayName: z.string().min(1).max(80),
  clientToken: z.string().min(1).max(64).optional(),
});

export const joinGroupSchema = z.object({
  hexCode: z.string().length(8),
  displayName: z.string().min(1).max(80),
  clientToken: z.string().min(1).max(64).optional(),
});

export const setGamesSchema = z.object({
  games: z
    .array(z.object({ slug: z.string().min(1), isActive: z.boolean() }))
    .max(20),
});

const period = z.enum(["day", "week", "all"]);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

export const groupScoresQuerySchema = z.object({
  date: date.optional(),
  game: z.string().min(1).max(40).optional(),
  period: period.optional(),
});

export const leaderboardQuerySchema = z.object({
  game: z.string().min(1).max(40),
  period: period.optional(),
});
