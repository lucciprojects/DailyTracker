// Wordle: "Wordle 1,234 4/6" followed by the emoji grid. X counts as 7 guesses.

import { UnparseablePasteError, type ParseResult } from "../types.js";

const HEADER = /wordle\s+([\d,]+)\s+([1-6X])\/6/i;

export function identify(raw: string): number {
  return HEADER.test(raw) ? 1 : 0;
}

export function parse(raw: string): ParseResult {
  const match = raw.match(HEADER);
  if (!match) throw new UnparseablePasteError("wordle");

  return {
    scoreValue: match[2].toUpperCase() === "X" ? 7 : Number(match[2]),
    detail: { puzzle: Number(match[1].replace(/,/g, "")) },
  };
}
