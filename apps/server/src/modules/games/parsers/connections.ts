// Connections: "Connections / Puzzle #123" plus solved coloured rows. Score is rows solved.

import { UnparseablePasteError, type ParseResult } from "../types.js";

const HEADER = /^\s*connections\b/i;
const ROW = /^[🟨🟩🟦🟪]{4}$/gmu;

export function identify(raw: string): number {
  return HEADER.test(raw) ? 1 : 0;
}

export function parse(raw: string): ParseResult {
  if (!identify(raw)) throw new UnparseablePasteError("connections");

  const rows = raw.match(ROW) ?? [];
  if (rows.length === 0) throw new UnparseablePasteError("connections", "No solved rows found");

  return { scoreValue: rows.length, detail: { solvedRows: rows.length } };
}
