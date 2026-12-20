// SQL for group_members: active checks, joins and the member list.

import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { GroupMember } from "@dailytracker/shared";
import { pool } from "../../db/pool.js";

type MemberListRow = RowDataPacket & {
  member_id: number;
  display_name: string;
  owner_member_id: number;
};

export async function isActive(groupId: number, memberId: number): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT 1 FROM group_members WHERE group_id = ? AND member_id = ? AND left_at IS NULL",
    [groupId, memberId],
  );
  return rows.length > 0;
}

export async function add(
  groupId: number,
  memberId: number,
  nickname: string,
): Promise<void> {
  await pool.query<ResultSetHeader>(
    `INSERT INTO group_members (group_id, member_id, nickname)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE left_at = NULL, nickname = VALUES(nickname)`,
    [groupId, memberId, nickname],
  );
}

export async function list(groupId: number): Promise<GroupMember[]> {
  const [rows] = await pool.query<MemberListRow[]>(
    `SELECT gm.member_id, COALESCE(gm.nickname, m.display_name) AS display_name, g.owner_member_id
     FROM group_members gm
     JOIN members m ON m.id = gm.member_id
     JOIN \`groups\` g ON g.id = gm.group_id
     WHERE gm.group_id = ? AND gm.left_at IS NULL`,
    [groupId],
  );
  return rows.map((row) => ({
    memberId: row.member_id,
    displayName: row.display_name,
    isOwner: row.member_id === row.owner_member_id,
  }));
}
