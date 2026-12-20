// Request and response DTOs for the API.

import type { Group, GroupMember, Message, ScoreEntry } from "./entities";
import type { DetectionCandidate, GameInfo, Period } from "./games";

export type CreateGroupRequest = {
  name: string;
  displayName: string;
  clientToken?: string;
};

export type CreateGroupResponse = {
  hexCode: string;
  memberToken: string;
};

export type JoinGroupRequest = {
  hexCode: string;
  displayName: string;
  clientToken?: string;
};

export type JoinGroupResponse = {
  hexCode: string;
  memberToken: string;
};

export type GroupResponse = {
  group: Group;
  games: GameInfo[];
  members: GroupMember[];
  isOwner: boolean;
};

export type GamesResponse = {
  games: GameInfo[];
};

export type SetGamesRequest = {
  games: { slug: string; isActive: boolean }[];
};

export type PreviewRequest = {
  rawPaste: string;
};

export type PreviewResponse = {
  candidates: DetectionCandidate[];
};

export type UploadScoreRequest = {
  rawPaste: string;
  playDate: string;
  gameSlug?: string;
};

export type UploadScoreResponse = {
  score: ScoreEntry;
};

export type ScoresResponse = {
  scores: ScoreEntry[];
};

export type GroupScoresQuery = {
  date?: string;
  game?: string;
  period?: Period;
};

export type LeaderboardQuery = {
  game: string;
  period?: Period;
};

export type LeaderboardRow = {
  memberId: number;
  displayName: string;
  score: number;
  entries: number;
};

export type LeaderboardResponse = {
  rows: LeaderboardRow[];
};

export type SendMessageRequest = {
  body: string;
};

export type MessagesResponse = {
  messages: Message[];
};

export type ErrorResponse = {
  error: string;
  message?: string;
  gameSlug?: string;
};
