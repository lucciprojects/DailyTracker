// SQL for login sessions.

import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../../db/pool.js";

type SessionRow = RowDataPacket & { member_id: number };

export async function createSession(
  id: string,
  memberId: number,
  expiresAt: Date,
): Promise<void> {
  await pool.query<ResultSetHeader>(
    "INSERT INTO sessions (id, member_id, expires_at) VALUES (?, ?, ?)",
    [id, memberId, expiresAt],
  );
}

export async function findMemberId(sessionId: string): Promise<number | undefined> {
  const [rows] = await pool.query<SessionRow[]>(
    "SELECT member_id FROM sessions WHERE id = ? AND expires_at > NOW()",
    [sessionId],
  );
  return rows[0]?.member_id;
}

export async function deleteSession(sessionId: string): Promise<void> {
  await pool.query("DELETE FROM sessions WHERE id = ?", [sessionId]);
}
