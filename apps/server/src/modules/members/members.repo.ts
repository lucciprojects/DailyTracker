// Minimal SQL for global members: lookup by token or id, and create.

import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../../db/pool.js";

export type MemberRow = {
  id: number;
  client_token: string;
  display_name: string;
};

type MemberResult = RowDataPacket & MemberRow;

export async function findByToken(token: string): Promise<MemberRow | undefined> {
  const [rows] = await pool.query<MemberResult[]>(
    "SELECT id, client_token, display_name FROM members WHERE client_token = ?",
    [token],
  );
  return rows[0];
}

export async function findById(id: number): Promise<MemberRow | undefined> {
  const [rows] = await pool.query<MemberResult[]>(
    "SELECT id, client_token, display_name FROM members WHERE id = ?",
    [id],
  );
  return rows[0];
}

export async function create(token: string, displayName: string): Promise<MemberRow> {
  const [result] = await pool.query<ResultSetHeader>(
    "INSERT INTO members (client_token, display_name) VALUES (?, ?)",
    [token, displayName],
  );
  return { id: result.insertId, client_token: token, display_name: displayName };
}
