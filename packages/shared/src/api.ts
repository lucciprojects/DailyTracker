// Request and response DTOs for the API.

import type { Group, GroupMember, Member, Message, ScoreEntry } from "./entities";
import type { DetectionCandidate, GameInfo, Period } from "./games";

export type AuthMeResponse = {
  member: Member | null;
};

export type CreateGroupRequest = {
  name: string;
};

export type CreateGroupResponse = {
  id: number;
  hexCode: string;
  name: string;
  ownerMemberId: string;
};

export type JoinGroupRequest = {
  hexCode: string;
};

export type JoinGroupResponse = {
  id: number;
  hexCode: string;
  name: string;
  ownerMemberId: string;
  joined: boolean;
};

export type MyGroupsResponse = {
  groups: Array<Group & { isOwner: boolean }>;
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
  memberId: string;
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
