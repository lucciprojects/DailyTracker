// Catfishing: guesses out of 10 (lower is better).

import { UnparseablePasteError, type ParseResult } from "../types.js";

const HEADER = /catfishing\.net/i;
const SCORE = /#\d+\s*-\s*(\d+)\/10/i;

export function identify(raw: string): number {
  return HEADER.test(raw) || SCORE.test(raw) ? 1 : 0;
}

export function parse(raw: string): ParseResult {
  const match = raw.match(SCORE);
  if (!match) throw new UnparseablePasteError("catfish");
  return { scoreValue: Number(match[1]), detail: { guesses: Number(match[1]) } };
}
