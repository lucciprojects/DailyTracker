// Shared entity shapes used by both the API and the website.

export type Member = {
  id: string;
  displayName: string;
  email?: string;
  avatarUrl?: string | null;
};

export type Group = {
  id: number;
  hexCode: string;
  name: string;
  ownerMemberId: string;
};

export type GroupMember = {
  memberId: string;
  displayName: string;
  isOwner: boolean;
};

export type ScoreEntry = {
  id: number;
  memberId: string;
  gameSlug: string;
  playDate: string;
  rawPaste: string;
  scoreValue: number;
  createdAt: string;
};

export type Message = {
  id: number;
  groupId: number;
  memberId: string;
  displayName: string;
  body: string;
  createdAt: string;
};
