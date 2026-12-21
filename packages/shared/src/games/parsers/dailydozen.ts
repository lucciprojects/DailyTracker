// Daily Dozen Trivia: total score.

import { UnparseablePasteError, type ParseResult } from "../types.js";

const HEADER = /DailyDozenTrivia\.com|The Dozen: Daily Trivia|#TheDailyDozen/i;
const SCORE = /Score:\s*([\d,]+)/i;

export function identify(raw: string): number {
  return HEADER.test(raw) ? 1 : 0;
}

export function parse(raw: string): ParseResult {
  const match = raw.match(SCORE);
  if (!match) throw new UnparseablePasteError("dailydozen");
  return { scoreValue: Number(match[1].replace(/,/g, "")), detail: { score: Number(match[1].replace(/,/g, "")) } };
}
