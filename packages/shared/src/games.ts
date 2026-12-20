// Shared game catalog types and the time periods used by leaderboards.

export type Period = "day" | "week" | "all";

export type GameInfo = {
  slug: string;
  name: string;
  scoreLabel: string;
  lowerIsBetter: boolean;
};

export type DetectionCandidate = {
  slug: string;
  name: string;
  scoreValue: number;
  confidence: number;
};
