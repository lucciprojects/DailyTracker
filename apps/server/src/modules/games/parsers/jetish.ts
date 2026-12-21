// Jetish (Plain): distance in meters.

import { UnparseablePasteError, type ParseResult } from "../types.js";

const HEADER = /jetish\.com|^Plain\s+#/im;
const SCORE = /Plain\s+#\d+\s+[^\n]*?([\d,]+)\s*m\b/i;

export function identify(raw: string): number {
  return HEADER.test(raw) ? 1 : 0;
}

export function parse(raw: string): ParseResult {
  const match = raw.match(SCORE);
  if (!match) throw new UnparseablePasteError("jetish");
  return { scoreValue: Number(match[1].replace(/,/g, "")), detail: { meters: Number(match[1].replace(/,/g, "")) } };
}
