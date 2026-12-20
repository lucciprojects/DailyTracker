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
