// SQL for member accounts (Google identity).

import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../../db/pool.js";

export type MemberRow = {
  id: number;
  google_sub: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
};

type MemberResult = RowDataPacket & MemberRow;

export async function findById(id: number): Promise<MemberRow | undefined> {
  const [rows] = await pool.query<MemberResult[]>(
    "SELECT id, google_sub, email, display_name, avatar_url FROM members WHERE id = ?",
    [id],
  );
  return rows[0];
}

export async function findByGoogleSub(
  googleSub: string,
): Promise<MemberRow | undefined> {
  const [rows] = await pool.query<MemberResult[]>(
    "SELECT id, google_sub, email, display_name, avatar_url FROM members WHERE google_sub = ?",
    [googleSub],
  );
  return rows[0];
}

type UpsertInput = {
  googleSub: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
};

export async function upsertGoogle(input: UpsertInput): Promise<MemberRow> {
  await pool.query<ResultSetHeader>(
    `INSERT INTO members (google_sub, email, display_name, avatar_url)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       email = VALUES(email),
       display_name = VALUES(display_name),
       avatar_url = VALUES(avatar_url)`,
    [input.googleSub, input.email, input.displayName, input.avatarUrl],
  );
  const row = await findByGoogleSub(input.googleSub);
  if (!row) throw new Error("Failed to upsert member");
  return row;
}
