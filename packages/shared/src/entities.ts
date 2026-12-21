// Shared entity shapes used by both the API and the website.

export type Member = {
  id: number;
  displayName: string;
  email?: string;
  avatarUrl?: string | null;
};

export type Group = {
  id: number;
  hexCode: string;
  name: string;
  ownerMemberId: number;
};

export type GroupMember = {
  memberId: number;
  displayName: string;
  isOwner: boolean;
};

export type ScoreEntry = {
  id: number;
  memberId: number;
  gameSlug: string;
  playDate: string;
  rawPaste: string;
  scoreValue: number;
  createdAt: string;
};

export type Message = {
  id: number;
  groupId: number;
  memberId: number;
  displayName: string;
  body: string;
  createdAt: string;
};
