// Types and errors shared by the game catalog, registry and parsers.

import type { GameInfo } from "@dailytracker/shared";

export type ParseResult = {
  scoreValue: number;
  detail: Record<string, unknown>;
};

export type GameDefinition = GameInfo & {
  identify(raw: string): number;
  parse(raw: string): ParseResult;
};

export class UnparseablePasteError extends Error {
  constructor(
    public slug: string,
    message?: string,
  ) {
    super(message ?? `That does not look like a ${slug} result`);
  }
}
