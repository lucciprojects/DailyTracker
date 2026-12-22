// Supabase-backed API used by the web app (no Express server).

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
  LeaderboardRow,
  MessagesResponse,
  MyGroupsResponse,
  PreviewRequest,
  PreviewResponse,
  ScoresResponse,
  SendMessageRequest,
  SetGamesRequest,
  UploadScoreRequest,
  UploadScoreResponse,
} from "@dailytracker/shared";
import { detect, gameInfo, parseWith } from "@dailytracker/shared";
import { supabase } from "../lib/supabase";

type GroupRow = { id: number; hex_code: string; name: string; owner_member_id: string };
type MemberRow = { group_id: number; member_id: string; nickname: string | null; left_at: string | null; profiles: { display_name: string; avatar_url: string | null } | { display_name: string; avatar_url: string | null }[] | null };
type GameRow = { game_slug: string; is_active: boolean; sort_order: number };
type ScoreRow = { id: number; member_id: string; game_slug: string; play_date: string; raw_paste: string; score_value: number | string; created_at: string };
type MessageRow = { id: number; group_id: number; member_id: string; body: string; created_at: string; profiles: { display_name: string } | { display_name: string }[] | null };

const err = (message: string) => new Error(message);

async function uid(): Promise<string> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw err("Not logged in");
  return data.user.id;
}

const profileName = (p: MemberRow["profiles"]): string => {
  if (!p) return "Member";
  const row = Array.isArray(p) ? p[0] : p;
  return row?.display_name ?? "Member";
};

async function getGroupRow(hex: string): Promise<GroupRow> {
  const { data, error } = await supabase
    .from("groups")
    .select("id, hex_code, name, owner_member_id")
    .eq("hex_code", hex.toUpperCase())
    .single();
  if (error || !data) throw err("Group not found. Join this group first.");
  return data as GroupRow;
}

async function getActiveMemberIds(groupId: number): Promise<string[]> {
  const { data, error } = await supabase
    .from("group_members")
    .select("member_id")
    .eq("group_id", groupId)
    .is("left_at", null);
  if (error) throw err(error.message);
  return (data ?? []).map((r: { member_id: string }) => r.member_id);
}

function mapScore(r: ScoreRow) {
  return {
    id: r.id,
    memberId: r.member_id,
    gameSlug: r.game_slug,
    playDate: r.play_date,
    rawPaste: r.raw_paste,
    scoreValue: Number(r.score_value),
    createdAt: r.created_at,
  };
}

export const api = {
  me: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return { member: null };
    const meta = data.user.user_metadata ?? {};
    return {
      member: {
        id: data.user.id,
        displayName: (meta.full_name as string) || (meta.name as string) || data.user.email?.split("@")[0] || "Player",
        email: data.user.email,
        avatarUrl: (meta.avatar_url as string) ?? null,
      },
    };
  },

  logout: async () => {
    await supabase.auth.signOut();
    return { ok: true as const };
  },

  createGroup: async (body: CreateGroupRequest): Promise<CreateGroupResponse> => {
    const { data, error } = await supabase.rpc("create_group", { p_name: body.name });
    if (error) throw err(error.message);
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) throw err("Could not create group");
    return { id: row.id, hexCode: row.hex_code, name: row.name, ownerMemberId: row.owner_member_id };
  },

  joinGroup: async (body: JoinGroupRequest): Promise<JoinGroupResponse> => {
    const { data, error } = await supabase.rpc("join_group", { p_hex: body.hexCode.toUpperCase() });
    if (error) throw err(error.message);
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) throw err("Invalid group code");
    return { id: row.id, hexCode: row.hex_code, name: row.name, ownerMemberId: row.owner_member_id, joined: true };
  },

  myGroups: async (): Promise<MyGroupsResponse> => {
    const userId = await uid();
    const { data, error } = await supabase
      .from("group_members")
      .select("group_id, groups(id, hex_code, name, owner_member_id)")
      .eq("member_id", userId)
      .is("left_at", null);
    if (error) throw err(error.message);
    const groups = (data ?? []).map((r: any) => {
      const g = Array.isArray(r.groups) ? r.groups[0] : r.groups;
      return {
        id: g.id,
        hexCode: g.hex_code,
        name: g.name,
        ownerMemberId: g.owner_member_id,
        isOwner: g.owner_member_id === userId,
      };
    });
    return { groups };
  },

  getGroup: async (hex: string): Promise<GroupResponse> => {
    const userId = await uid();
    const group = await getGroupRow(hex);

    const [{ data: members, error: mErr }, { data: games, error: gErr }] = await Promise.all([
      supabase
        .from("group_members")
        .select("member_id, nickname, left_at, profiles(display_name, avatar_url)")
        .eq("group_id", group.id)
        .is("left_at", null),
      supabase
        .from("group_games")
        .select("game_slug, is_active, sort_order")
        .eq("group_id", group.id)
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
    ]);
    if (mErr) throw err(mErr.message);
    if (gErr) throw err(gErr.message);

    const memberRows = (members ?? []) as MemberRow[];
    const isMember = memberRows.some((m) => m.member_id === userId);
    if (!isMember) throw err("Join this group first.");

    const gameRows = (games ?? []) as GameRow[];
    const activeGames = gameRows.map((gr) => {
      const info = gameInfo.find((g) => g.slug === gr.game_slug);
      return {
        slug: gr.game_slug,
        name: info?.name ?? gr.game_slug,
        scoreLabel: info?.scoreLabel ?? "score",
        lowerIsBetter: info?.lowerIsBetter ?? true,
        playUrl: info?.playUrl ?? "",
        isActive: gr.is_active,
        sortOrder: gr.sort_order,
      };
    });

    return {
      group: { id: group.id, hexCode: group.hex_code, name: group.name, ownerMemberId: group.owner_member_id },
      games: activeGames,
      members: memberRows.map((m) => ({
        memberId: m.member_id,
        displayName: profileName(m.profiles),
        isOwner: m.member_id === group.owner_member_id,
      })),
      isOwner: group.owner_member_id === userId,
    };
  },

  previewScore: async (body: PreviewRequest): Promise<PreviewResponse> => {
    const candidates = detect(body.rawPaste);
    return { candidates: candidates.map((c) => ({ slug: c.slug, name: c.name, scoreValue: c.scoreValue, confidence: c.confidence })) };
  },

  uploadScore: async (body: UploadScoreRequest): Promise<UploadScoreResponse> => {
    const userId = await uid();
    const candidates = detect(body.rawPaste);
    const slug = body.gameSlug ?? (candidates.length === 1 ? candidates[0].slug : "");
    if (!slug) {
      throw err(candidates.length > 1 ? "Multiple games detected. Please pick one." : "Could not detect game from paste.");
    }
    const parsed = parseWith(slug, body.rawPaste);
    const { data, error } = await supabase
      .from("score_entries")
      .upsert(
        {
          member_id: userId,
          game_slug: slug,
          play_date: body.playDate,
          raw_paste: body.rawPaste,
          parsed_json: parsed.detail,
          score_value: parsed.scoreValue,
        },
        { onConflict: "member_id,game_slug,play_date" },
      )
      .select("id, member_id, game_slug, play_date, raw_paste, score_value, created_at")
      .single();
    if (error) throw err(error.message);
    return { score: mapScore(data as ScoreRow) };
  },

  getGroupScores: async (hex: string, query: GroupScoresQuery = {}): Promise<ScoresResponse> => {
    const group = await getGroupRow(hex);
    const memberIds = await getActiveMemberIds(group.id);
    if (memberIds.length === 0) return { scores: [] };

    let q = supabase
      .from("score_entries")
      .select("id, member_id, game_slug, play_date, raw_paste, score_value, created_at")
      .in("member_id", memberIds)
      .order("play_date", { ascending: false })
      .order("created_at", { ascending: false });
    if (query.game) q = q.eq("game_slug", query.game);

    // period filters (day handled client-side in GroupHome; keep support here too)
    if (query.period === "week") {
      const d = new Date();
      d.setDate(d.getDate() - 6);
      const from = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      q = q.gte("play_date", from);
    } else if (query.period === "day") {
      const d = new Date();
      const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      q = q.eq("play_date", query.date ?? day);
    } else if (query.date) {
      q = q.eq("play_date", query.date);
    }

    const { data, error } = await q;
    if (error) throw err(error.message);
    return { scores: (data ?? []).map((r: any) => mapScore(r as ScoreRow)) };
  },

  getMyScores: async (): Promise<ScoresResponse> => {
    const userId = await uid();
    const { data, error } = await supabase
      .from("score_entries")
      .select("id, member_id, game_slug, play_date, raw_paste, score_value, created_at")
      .eq("member_id", userId)
      .order("play_date", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw err(error.message);
    return { scores: (data ?? []).map((r: any) => mapScore(r as ScoreRow)) };
  },

  getLeaderboard: async (hex: string, query: LeaderboardQuery): Promise<LeaderboardResponse> => {
    const group = await getGroupRow(hex);
    const memberIds = await getActiveMemberIds(group.id);
    if (memberIds.length === 0) return { rows: [] };

    let q = supabase
      .from("score_entries")
      .select("member_id, score_value, play_date")
      .in("member_id", memberIds)
      .eq("game_slug", query.game);
    if (query.period === "day") {
      const d = new Date();
      const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      q = q.eq("play_date", day);
    } else if (query.period === "week") {
      const d = new Date();
      d.setDate(d.getDate() - 6);
      const from = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      q = q.gte("play_date", from);
    }
    const { data, error } = await q;
    if (error) throw err(error.message);

    // names
    const { data: members } = await supabase
      .from("group_members")
      .select("member_id, profiles(display_name)")
      .eq("group_id", group.id)
      .is("left_at", null);
    const nameById = new Map<string, string>();
    for (const m of (members ?? []) as any[]) {
      const p = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;
      nameById.set(m.member_id, p?.display_name ?? "Member");
    }

    const agg = new Map<string, { total: number; count: number }>();
    for (const r of (data ?? []) as any[]) {
      const cur = agg.get(r.member_id) ?? { total: 0, count: 0 };
      cur.total += Number(r.score_value);
      cur.count += 1;
      agg.set(r.member_id, cur);
    }

    const info = gameInfo.find((g) => g.slug === query.game);
    const lowerIsBetter = info?.lowerIsBetter ?? true;
    const rows: LeaderboardRow[] = [...agg.entries()].map(([memberId, v]) => ({
      memberId,
      displayName: nameById.get(memberId) ?? "Member",
      score: v.total / v.count,
      entries: v.count,
    }));
    rows.sort((a, b) => (lowerIsBetter ? a.score - b.score : b.score - a.score) || a.displayName.localeCompare(b.displayName));
    return { rows };
  },

  getMessages: async (hex: string): Promise<MessagesResponse> => {
    const group = await getGroupRow(hex);
    const { data, error } = await supabase
      .from("messages")
      .select("id, group_id, member_id, body, created_at, profiles(display_name)")
      .eq("group_id", group.id)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(100);
    if (error) throw err(error.message);
    const messages = (data ?? []).map((r: any) => {
      const p = Array.isArray(r.profiles) ? r.profiles[0] : r.profiles;
      return { id: r.id, groupId: r.group_id, memberId: r.member_id, displayName: p?.display_name ?? "Member", body: r.body, createdAt: r.created_at };
    });
    return { messages };
  },

  sendMessage: async (hex: string, body: SendMessageRequest): Promise<MessagesResponse> => {
    const userId = await uid();
    const group = await getGroupRow(hex);
    const { error } = await supabase.from("messages").insert({ group_id: group.id, member_id: userId, body: body.body });
    if (error) throw err(error.message);
    return api.getMessages(hex);
  },

  getGames: async (): Promise<GamesResponse> => ({ games: gameInfo }),

  getHiddenGames: async (): Promise<string[]> => {
    const userId = await uid();
    const { data, error } = await supabase
      .from("profiles")
      .select("hidden_game_slugs")
      .eq("id", userId)
      .single();
    if (error) {
      // Migration 003 may not be applied yet; default to showing all games.
      if (error.message.includes("hidden_game_slugs")) return [];
      throw err(error.message);
    }
    return ((data as { hidden_game_slugs?: string[] | null } | null)?.hidden_game_slugs ?? []) as string[];
  },

  setHiddenGames: async (hiddenGameSlugs: string[]): Promise<void> => {
    const userId = await uid();
    const { error } = await supabase
      .from("profiles")
      .update({ hidden_game_slugs: hiddenGameSlugs })
      .eq("id", userId);
    if (error) throw err(error.message);
  },

  setGroupGames: async (hex: string, body: SetGamesRequest): Promise<GamesResponse> => {
    const group = await getGroupRow(hex);
    for (let i = 0; i < body.games.length; i++) {
      const g = body.games[i];
      const { error } = await supabase.from("group_games").upsert(
        { group_id: group.id, game_slug: g.slug, is_active: g.isActive, sort_order: i },
        { onConflict: "group_id,game_slug" },
      );
      if (error) throw err(error.message);
    }
    return api.getGames();
  },

  renameGroup: async (hex: string, name: string): Promise<void> => {
    const group = await getGroupRow(hex);
    const userId = await uid();
    if (group.owner_member_id !== userId) throw err("Only the owner can rename the group");
    const { error } = await supabase.from("groups").update({ name: name.trim() }).eq("id", group.id);
    if (error) throw err(error.message);
  },

  transferOwner: async (hex: string, newOwnerId: string): Promise<void> => {
    const { error } = await supabase.rpc("transfer_group_owner", { p_hex: hex.toUpperCase(), p_new_owner: newOwnerId });
    if (error) throw err(error.message);
  },

  removeMember: async (hex: string, memberId: string): Promise<void> => {
    const group = await getGroupRow(hex);
    const userId = await uid();
    if (group.owner_member_id !== userId) throw err("Only the owner can remove members");
    if (memberId === group.owner_member_id) throw err("Owner cannot be removed");
    const { error } = await supabase
      .from("group_members")
      .update({ left_at: new Date().toISOString() })
      .eq("group_id", group.id)
      .eq("member_id", memberId);
    if (error) throw err(error.message);
  },

  leaveGroup: async (hex: string): Promise<void> => {
    const group = await getGroupRow(hex);
    const userId = await uid();
    if (group.owner_member_id === userId) throw err("Owner must transfer ownership before leaving");
    const { error } = await supabase
      .from("group_members")
      .update({ left_at: new Date().toISOString() })
      .eq("group_id", group.id)
      .eq("member_id", userId);
    if (error) throw err(error.message);
  },
};
