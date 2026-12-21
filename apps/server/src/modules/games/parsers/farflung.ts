// Farflung: distance in km (lower is better).

import { UnparseablePasteError, type ParseResult } from "../types.js";

const HEADER = /Farflung\s+#\d+/i;
const SCORE = /Farflung\s+#\d+\s*[·•]\s*([\d,]+)\/500\s*km/i;

export function identify(raw: string): number {
  return HEADER.test(raw) ? 1 : 0;
}

export function parse(raw: string): ParseResult {
  const match = raw.match(SCORE);
  if (!match) throw new UnparseablePasteError("farflung");
  return { scoreValue: Number(match[1].replace(/,/g, "")), detail: { km: Number(match[1].replace(/,/g, "")) } };
}
