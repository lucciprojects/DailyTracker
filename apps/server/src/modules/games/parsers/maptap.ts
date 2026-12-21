// MapTap: final score from the shared result.

import { UnparseablePasteError, type ParseResult } from "../types.js";

const HEADER = /maptap\.gg/i;
const SCORE = /Final score:\s*([\d,]+)/i;

export function identify(raw: string): number {
  return HEADER.test(raw) || SCORE.test(raw) ? 1 : 0;
}

export function parse(raw: string): ParseResult {
  const match = raw.match(SCORE);
  if (!match) throw new UnparseablePasteError("maptap");
  return { scoreValue: Number(match[1].replace(/,/g, "")), detail: { finalScore: Number(match[1].replace(/,/g, "")) } };
}
