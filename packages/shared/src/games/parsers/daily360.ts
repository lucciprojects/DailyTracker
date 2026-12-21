// Daily 360: points out of 360.

import { UnparseablePasteError, type ParseResult } from "../types.js";

const HEADER = /Daily\s+360\s+#\d+/i;
const SCORE = /Daily\s+360\s+#\d+\s*[—-]\s*([\d,]+)\/360/i;

export function identify(raw: string): number {
  return HEADER.test(raw) ? 1 : 0;
}

export function parse(raw: string): ParseResult {
  const match = raw.match(SCORE);
  if (!match) throw new UnparseablePasteError("daily360");
  return { scoreValue: Number(match[1].replace(/,/g, "")), detail: { points: Number(match[1].replace(/,/g, "")) } };
}
