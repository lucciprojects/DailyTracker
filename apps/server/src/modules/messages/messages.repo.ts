// SQL for group-scoped chat, tied to an active membership via the composite FK.

import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { Message } from "@dailytracker/shared";
import { pool } from "../../db/pool.js";

type Row = RowDataPacket & {
  id: number;
  group_id: number;
  member_id: number;
  display_name: string;
  body: string;
  created_at: string | Date;
};

const toMessage = (row: Row): Message => ({
  id: row.id,
  groupId: row.group_id,
  memberId: row.member_id,
  displayName: row.display_name,
  body: row.body,
  createdAt: new Date(row.created_at).toISOString(),
});

export async function list(groupId: number): Promise<Message[]> {
  const [rows] = await pool.query<Row[]>(
    `SELECT msg.id, msg.group_id, msg.member_id,
            COALESCE(gm.nickname, m.display_name) AS display_name,
            msg.body, msg.created_at
     FROM messages msg
     JOIN members m ON m.id = msg.member_id
     JOIN group_members gm
       ON gm.group_id = msg.group_id AND gm.member_id = msg.member_id
     WHERE msg.group_id = ?
     ORDER BY msg.created_at DESC, msg.id DESC
     LIMIT 100`,
    [groupId],
  );
  return rows.map(toMessage);
}

export async function create(
  groupId: number,
  memberId: number,
  body: string,
): Promise<Message> {
  const [result] = await pool.query<ResultSetHeader>(
    "INSERT INTO messages (group_id, member_id, body) VALUES (?, ?, ?)",
    [groupId, memberId, body],
  );
  const [rows] = await pool.query<Row[]>(
    `SELECT msg.id, msg.group_id, msg.member_id,
            COALESCE(gm.nickname, m.display_name) AS display_name,
            msg.body, msg.created_at
     FROM messages msg
     JOIN members m ON m.id = msg.member_id
     JOIN group_members gm
       ON gm.group_id = msg.group_id AND gm.member_id = msg.member_id
     WHERE msg.id = ?`,
    [result.insertId],
  );
  return toMessage(rows[0]);
}
