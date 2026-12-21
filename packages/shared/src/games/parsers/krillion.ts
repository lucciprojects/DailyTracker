// Krillion: puzzle number and score.

import { UnparseablePasteError, type ParseResult } from "../types.js";

const HEADER = /Krillion\s+#([\d,]+)/i;

export function identify(raw: string): number {
  return HEADER.test(raw) ? 1 : 0;
}

export function parse(raw: string): ParseResult {
  const header = raw.match(HEADER);
  if (!header) throw new UnparseablePasteError("krillion");
  const score = raw.match(/\n\s*([\d,]+)\s*(?:\n|$)/);
  if (!score) throw new UnparseablePasteError("krillion");
  return { scoreValue: Number(score[1].replace(/,/g, "")), detail: { puzzle: Number(header[1].replace(/,/g, "")) } };
}
