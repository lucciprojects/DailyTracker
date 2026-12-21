// SQL for the groups table.

import type { RowDataPacket } from "mysql2";
import type { Group } from "@dailytracker/shared";
import { pool } from "../../db/pool.js";

type GroupRow = RowDataPacket & {
  id: number;
  hex_code: string;
  name: string;
  owner_member_id: number;
};

const toGroup = (row: GroupRow): Group => ({
  id: row.id,
  hexCode: row.hex_code,
  name: row.name,
  ownerMemberId: row.owner_member_id,
});

export async function findByHex(hexCode: string): Promise<Group | undefined> {
  const [rows] = await pool.query<GroupRow[]>(
    "SELECT id, hex_code, name, owner_member_id FROM `groups` WHERE hex_code = ?",
    [hexCode.toUpperCase()],
  );
  return rows[0] ? toGroup(rows[0]) : undefined;
}

export async function listForMember(
  memberId: number,
): Promise<Array<Group & { isOwner: boolean }>> {
  const [rows] = await pool.query<GroupRow[]>(
    `SELECT g.id, g.hex_code, g.name, g.owner_member_id
     FROM \`groups\` g
     JOIN group_members gm ON gm.group_id = g.id
     WHERE gm.member_id = ? AND gm.left_at IS NULL
     ORDER BY g.name`,
    [memberId],
  );
  return rows.map((row) => ({
    ...toGroup(row),
    isOwner: row.owner_member_id === memberId,
  }));
}
