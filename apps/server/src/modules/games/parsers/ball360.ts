// Ball 360: points out of 360.

import { UnparseablePasteError, type ParseResult } from "../types.js";

const HEADER = /ball360\.app/i;
const SCORE = /([\d,]+)\/360\s+points/i;

export function identify(raw: string): number {
  return HEADER.test(raw) ? 1 : 0;
}

export function parse(raw: string): ParseResult {
  const match = raw.match(SCORE);
  if (!match) throw new UnparseablePasteError("ball360");
  return { scoreValue: Number(match[1].replace(/,/g, "")), detail: { points: Number(match[1].replace(/,/g, "")) } };
}
