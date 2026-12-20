// SQL for member-centric score_entries: upsert and personal history.

import type { RowDataPacket } from "mysql2";
import type { ScoreEntry } from "@dailytracker/shared";
import { pool } from "../../db/pool.js";

export type Row = RowDataPacket & {
  id: number;
  member_id: number;
  game_slug: string;
  play_date: string | Date;
  raw_paste: string;
  score_value: string | number;
  created_at: string | Date;
};

const COLUMNS =
  "id, member_id, game_slug, play_date, raw_paste, score_value, created_at";

export const toEntry = (row: Row): ScoreEntry => {
  const date =
    row.play_date instanceof Date
      ? row.play_date.toISOString().slice(0, 10)
      : String(row.play_date).slice(0, 10);
  return {
    id: row.id,
    memberId: row.member_id,
    gameSlug: row.game_slug,
    playDate: date,
    rawPaste: row.raw_paste,
    scoreValue: Number(row.score_value),
    createdAt: new Date(row.created_at).toISOString(),
  };
};

type UpsertInput = {
  memberId: number;
  gameSlug: string;
  playDate: string;
  rawPaste: string;
  parsedJson: string;
  scoreValue: number;
};

export async function upsert(input: UpsertInput): Promise<ScoreEntry> {
  await pool.query(
    `INSERT INTO score_entries
       (member_id, game_slug, play_date, raw_paste, parsed_json, score_value)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       raw_paste = VALUES(raw_paste),
       parsed_json = VALUES(parsed_json),
       score_value = VALUES(score_value),
       updated_at = NOW()`,
    [
      input.memberId,
      input.gameSlug,
      input.playDate,
      input.rawPaste,
      input.parsedJson,
      input.scoreValue,
    ],
  );

  const [rows] = await pool.query<Row[]>(
    `SELECT ${COLUMNS} FROM score_entries
     WHERE member_id = ? AND game_slug = ? AND play_date = ?`,
    [input.memberId, input.gameSlug, input.playDate],
  );
  return toEntry(rows[0]);
}

export async function listByMember(memberId: number): Promise<ScoreEntry[]> {
  const [rows] = await pool.query<Row[]>(
    `SELECT ${COLUMNS} FROM score_entries
     WHERE member_id = ? ORDER BY play_date DESC, id DESC`,
    [memberId],
  );
  return rows.map(toEntry);
}
