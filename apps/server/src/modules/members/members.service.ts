// Member lookups and Google-account upsert.

import type { Member } from "@dailytracker/shared";
import * as repo from "./members.repo.js";

const toMember = (row: repo.MemberRow): Member => ({
  id: row.id,
  displayName: row.display_name,
  email: row.email,
  avatarUrl: row.avatar_url,
});

export async function getById(id: number): Promise<Member | undefined> {
  const row = await repo.findById(id);
  return row ? toMember(row) : undefined;
}

export async function upsertGoogle(input: {
  googleSub: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
}): Promise<Member> {
  return toMember(await repo.upsertGoogle(input));
}
