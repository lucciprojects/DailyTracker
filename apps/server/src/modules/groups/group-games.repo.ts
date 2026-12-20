// SQL for each group's enabled games.

import type { RowDataPacket } from "mysql2";
import type { GameInfo } from "@dailytracker/shared";
import { pool } from "../../db/pool.js";
import { gameInfo } from "../games/catalog.js";

type Row = RowDataPacket & { game_slug: string };

const bySlug = new Map(gameInfo.map((game) => [game.slug, game]));

export async function listActive(groupId: number): Promise<GameInfo[]> {
  const [rows] = await pool.query<Row[]>(
    "SELECT game_slug FROM group_games WHERE group_id = ? AND is_active = 1 ORDER BY sort_order",
    [groupId],
  );
  return rows
    .map((row) => bySlug.get(row.game_slug))
    .filter((game): game is GameInfo => Boolean(game));
}

export async function replace(
  groupId: number,
  games: { slug: string; isActive: boolean }[],
): Promise<void> {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query("DELETE FROM group_games WHERE group_id = ?", [groupId]);

    let order = 0;
    for (const game of games) {
      await conn.query(
        "INSERT INTO group_games (group_id, game_slug, is_active, sort_order) VALUES (?, ?, ?, ?)",
        [groupId, game.slug, game.isActive ? 1 : 0, order++],
      );
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
