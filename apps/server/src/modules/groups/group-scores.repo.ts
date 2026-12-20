// SQL for group timelines and leaderboards, joined through active group membership.

import type { RowDataPacket } from "mysql2";
import type { LeaderboardRow, ScoreEntry } from "@dailytracker/shared";
import { pool } from "../../db/pool.js";
import { toEntry, type Row } from "../scores/scores.repo.js";

const COLUMNS =
  "s.id, s.member_id, s.game_slug, s.play_date, s.raw_paste, s.score_value, s.created_at";

export type TimelineFilter = {
  groupId: number;
  date?: string;
  from?: string;
  game?: string;
};

export async function timeline(filter: TimelineFilter): Promise<ScoreEntry[]> {
  const where = ["gm.group_id = ?", "gm.left_at IS NULL"];
  const params: (string | number)[] = [filter.groupId];

  if (filter.date) {
    where.push("s.play_date = ?");
    params.push(filter.date);
  } else if (filter.from) {
    where.push("s.play_date >= ?");
    params.push(filter.from);
  }
  if (filter.game) {
    where.push("s.game_slug = ?");
    params.push(filter.game);
  }

  const [rows] = await pool.query<Row[]>(
    `SELECT ${COLUMNS} FROM score_entries s
     JOIN group_members gm ON gm.member_id = s.member_id
     WHERE ${where.join(" AND ")}
     ORDER BY s.play_date DESC, s.id DESC`,
    params,
  );
  return rows.map(toEntry);
}

type LeaderboardRowResult = RowDataPacket & {
  member_id: number;
  display_name: string;
  score: string | number;
  entries: number;
};

export async function leaderboard(
  groupId: number,
  game: string,
  period: "day" | "week" | "all",
  lowerIsBetter: boolean,
): Promise<LeaderboardRow[]> {
  const params: (string | number)[] = [groupId, game];
  let where = "gm.group_id = ? AND gm.left_at IS NULL AND s.game_slug = ?";

  // One row per member/game/date, so AVG is the raw score on a day.
  const scoreExpr = "AVG(s.score_value)";
  if (period === "day") {
    where += " AND s.play_date = CURDATE()";
  } else if (period === "week") {
    where += " AND s.play_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)";
  }

  const [rows] = await pool.query<LeaderboardRowResult[]>(
    `SELECT s.member_id, COALESCE(gm.nickname, m.display_name) AS display_name,
            ${scoreExpr} AS score, COUNT(*) AS entries
     FROM score_entries s
     JOIN group_members gm ON gm.member_id = s.member_id
     JOIN members m ON m.id = s.member_id
     WHERE ${where}
     GROUP BY s.member_id, display_name
     ORDER BY score ${lowerIsBetter ? "ASC" : "DESC"}`,
    params,
  );

  return rows.map((row) => ({
    memberId: row.member_id,
    displayName: row.display_name,
    score: Number(row.score),
    entries: Number(row.entries),
  }));
}
