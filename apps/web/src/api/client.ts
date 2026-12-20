// Typed fetch wrapper that attaches the member token and uses shared DTOs.

import type {
  CreateGroupRequest,
  CreateGroupResponse,
  GamesResponse,
  GroupResponse,
  GroupScoresQuery,
  JoinGroupRequest,
  JoinGroupResponse,
  LeaderboardQuery,
  LeaderboardResponse,
  MessagesResponse,
  PreviewRequest,
  PreviewResponse,
  ScoresResponse,
  SendMessageRequest,
  SetGamesRequest,
  UploadScoreRequest,
  UploadScoreResponse,
} from "@dailytracker/shared";

const TOKEN_KEY = "dailytracker.memberToken";

export const getToken = (): string => localStorage.getItem(TOKEN_KEY) ?? "";
export const saveToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      ...(token ? { "x-member-token": token } : {}),
      ...options.headers,
    },
  });
  const data: unknown = await res.json().catch(() => ({}));
  if (!res.ok) {
    const body = data as { message?: string; error?: string };
    throw new Error(body.message ?? body.error ?? "Request failed");
  }
  return data as T;
}

export const api = {
  createGroup: (body: CreateGroupRequest) =>
    request<CreateGroupResponse>("/groups", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  joinGroup: (body: JoinGroupRequest) =>
    request<JoinGroupResponse>("/groups/join", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getGroup: (hex: string) => request<GroupResponse>(`/groups/${hex}`),
  previewScore: (body: PreviewRequest) =>
    request<PreviewResponse>("/scores/preview", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  uploadScore: (body: UploadScoreRequest) =>
    request<UploadScoreResponse>("/scores", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getGroupScores: (hex: string, query: GroupScoresQuery = {}) => {
    const params = new URLSearchParams();
    if (query.date) params.set("date", query.date);
    if (query.game) params.set("game", query.game);
    if (query.period) params.set("period", query.period);
    const suffix = params.toString();
    return request<ScoresResponse>(
      `/groups/${hex}/scores${suffix ? `?${suffix}` : ""}`,
    );
  },
  getMyScores: () => request<ScoresResponse>("/members/me/scores"),
  getLeaderboard: (hex: string, query: LeaderboardQuery) => {
    const params = new URLSearchParams();
    params.set("game", query.game);
    if (query.period) params.set("period", query.period);
    return request<LeaderboardResponse>(
      `/groups/${hex}/leaderboard?${params.toString()}`,
    );
  },
  getMessages: (hex: string) => request<MessagesResponse>(`/groups/${hex}/messages`),
  sendMessage: (hex: string, body: SendMessageRequest) =>
    request<MessagesResponse>(`/groups/${hex}/messages`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getGames: () => request<GamesResponse>("/games"),
  setGroupGames: (hex: string, body: SetGamesRequest) =>
    request<GamesResponse>(`/groups/${hex}/games`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
};
