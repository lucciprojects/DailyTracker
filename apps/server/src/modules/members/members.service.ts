// Resolves a browser token to a global member, creating one on first use.

import { randomUUID } from "node:crypto";
import type { Member } from "@dailytracker/shared";
import * as repo from "./members.repo.js";

type ResolvedMember = { member: Member; clientToken: string };

const toMember = (row: repo.MemberRow): Member => ({
  id: row.id,
  displayName: row.display_name,
});

export async function findOrCreate(
  clientToken: string | undefined,
  displayName: string,
): Promise<ResolvedMember> {
  const token = clientToken?.trim() || randomUUID();
  const row = (await repo.findByToken(token)) ?? (await repo.create(token, displayName));
  return { member: toMember(row), clientToken: token };
}

export async function getByToken(token: string): Promise<Member | undefined> {
  const row = await repo.findByToken(token);
  return row ? toMember(row) : undefined;
}

export async function getById(id: number): Promise<Member | undefined> {
  const row = await repo.findById(id);
  return row ? toMember(row) : undefined;
}
