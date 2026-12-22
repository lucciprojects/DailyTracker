// Daily 360: points out of 360.

import { UnparseablePasteError, type ParseResult } from "../types.js";

const SCORE = /(?:Score\s*:\s*|Daily\s+360\s+#\d+\s*[—-]\s*)([\d,]+)\s*\/\s*360/i;

export function identify(raw: string): number {
  if (/daily360\.io/i.test(raw)) return 1;
  if (/Daily\s*360\s+#\d+/i.test(raw)) return 1;
  return 0;
}

export function parse(raw: string): ParseResult {
  const match = raw.match(SCORE);
  if (!match) throw new UnparseablePasteError("daily360");
  const points = Number(match[1].replace(/,/g, ""));
  return { scoreValue: points, detail: { points } };
}
