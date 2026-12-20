// Detects candidate games from a paste and parses with an explicitly chosen game.

import type { DetectionCandidate } from "@dailytracker/shared";
import { findGame, games } from "./catalog.js";
import { UnparseablePasteError } from "./types.js";

export function detect(raw: string): DetectionCandidate[] {
  const candidates: DetectionCandidate[] = [];

  for (const game of games) {
    const confidence = game.identify(raw);
    if (!confidence) continue;
    try {
      candidates.push({
        slug: game.slug,
        name: game.name,
        scoreValue: game.parse(raw).scoreValue,
        confidence,
      });
    } catch {
      // Identified but unparseable: ignore it as a candidate.
    }
  }

  return candidates.sort((a, b) => b.confidence - a.confidence);
}

export function parseWith(slug: string, raw: string) {
  const game = findGame(slug);
  if (!game) throw new UnparseablePasteError(slug, "Unknown game");
  return game.parse(raw);
}
