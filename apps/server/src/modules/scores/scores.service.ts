// Preview detection and member-centric score upserts.

import type {
  PreviewRequest,
  PreviewResponse,
  ScoresResponse,
  UploadScoreRequest,
  UploadScoreResponse,
} from "@dailytracker/shared";
import { detect, parseWith } from "../games/registry.js";
import { UnparseablePasteError } from "../games/types.js";
import * as repo from "./scores.repo.js";

export function preview(input: PreviewRequest): PreviewResponse {
  return { candidates: detect(input.rawPaste) };
}

export async function upload(
  input: UploadScoreRequest,
  memberId: number,
): Promise<UploadScoreResponse> {
  const candidates = detect(input.rawPaste);
  const slug = input.gameSlug ?? candidates[0]?.slug;
  if (!slug) {
    throw new UnparseablePasteError("unknown", "Could not detect a game in that paste");
  }

  const parsed = parseWith(slug, input.rawPaste);
  const score = await repo.upsert({
    memberId,
    gameSlug: slug,
    playDate: input.playDate,
    rawPaste: input.rawPaste,
    parsedJson: JSON.stringify(parsed.detail),
    scoreValue: parsed.scoreValue,
  });
  return { score };
}

export async function myScores(memberId: number): Promise<ScoresResponse> {
  return { scores: await repo.listByMember(memberId) };
}
