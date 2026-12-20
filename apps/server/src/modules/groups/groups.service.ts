// Group creation, joining, detail, game config, timelines and leaderboards.

import { randomBytes } from "node:crypto";
import type { ResultSetHeader } from "mysql2";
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
  ScoresResponse,
  SetGamesRequest,
} from "@dailytracker/shared";
import { pool } from "../../db/pool.js";
import { AppError } from "../../middleware/error.js";
import { findGame } from "../games/catalog.js";
import * as membersService from "../members/members.service.js";
import * as groupGamesRepo from "./group-games.repo.js";
import * as groupScoresRepo from "./group-scores.repo.js";
import * as groupsRepo from "./groups.repo.js";
import * as membershipRepo from "./membership.repo.js";

const newHex = (): string => randomBytes(4).toString("hex").toUpperCase();
const dayString = (daysAgo: number): string => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString().slice(0, 10);
};

export async function create(input: CreateGroupRequest): Promise<CreateGroupResponse> {
  const { member, clientToken } = await membersService.findOrCreate(
    input.clientToken,
    input.displayName,
  );
  const hexCode = newHex();

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query<ResultSetHeader>(
      "INSERT INTO `groups` (hex_code, name, owner_member_id) VALUES (?, ?, ?)",
      [hexCode, input.name, member.id],
    );
    await conn.query(
      "INSERT INTO group_members (group_id, member_id, nickname) VALUES (?, ?, ?)",
      [result.insertId, member.id, input.displayName],
    );
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return { hexCode, memberToken: clientToken };
}

export async function join(input: JoinGroupRequest): Promise<JoinGroupResponse> {
  const { member, clientToken } = await membersService.findOrCreate(
    input.clientToken,
    input.displayName,
  );
  const group = await groupsRepo.findByHex(input.hexCode);
  if (!group) throw new AppError(404, "GROUP_NOT_FOUND", "No group has that code");

  await membershipRepo.add(group.id, member.id, input.displayName);
  return { hexCode: group.hexCode, memberToken: clientToken };
}

export async function getDetail(hexCode: string, memberId: number): Promise<GroupResponse> {
  const group = await groupsRepo.findByHex(hexCode);
  if (!group) throw new AppError(404, "GROUP_NOT_FOUND", "No group has that code");

  return {
    group,
    games: await groupGamesRepo.listActive(group.id),
    members: await membershipRepo.list(group.id),
    isOwner: group.ownerMemberId === memberId,
  };
}

export async function setGames(
  hexCode: string,
  input: SetGamesRequest,
): Promise<GamesResponse> {
  const group = await groupsRepo.findByHex(hexCode);
  if (!group) throw new AppError(404, "GROUP_NOT_FOUND", "No group has that code");

  const unique = new Map(input.games.map((game) => [game.slug, game]));
  if ([...unique.keys()].some((slug) => !findGame(slug))) {
    throw new AppError(400, "INVALID_GAME", "Unknown game slug");
  }

  await groupGamesRepo.replace(group.id, [...unique.values()]);
  return { games: await groupGamesRepo.listActive(group.id) };
}

export async function getScores(
  hexCode: string,
  query: GroupScoresQuery,
): Promise<ScoresResponse> {
  const group = await groupsRepo.findByHex(hexCode);
  if (!group) throw new AppError(404, "GROUP_NOT_FOUND", "No group has that code");

  const period = query.period ?? "day";
  return {
    scores: await groupScoresRepo.timeline({
      groupId: group.id,
      date: query.date ?? (period === "day" ? dayString(0) : undefined),
      from: !query.date && period === "week" ? dayString(6) : undefined,
      game: query.game,
    }),
  };
}

export async function getLeaderboard(
  hexCode: string,
  query: LeaderboardQuery,
): Promise<LeaderboardResponse> {
  const group = await groupsRepo.findByHex(hexCode);
  if (!group) throw new AppError(404, "GROUP_NOT_FOUND", "No group has that code");

  const game = findGame(query.game);
  if (!game) throw new AppError(400, "INVALID_GAME", "Unknown game slug");

  return {
    rows: await groupScoresRepo.leaderboard(
      group.id,
      query.game,
      query.period ?? "day",
      game.lowerIsBetter,
    ),
  };
}
