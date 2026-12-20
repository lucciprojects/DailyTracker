// Chat logic: group lookup and active membership are handled by the route guards.

import type { MessagesResponse, SendMessageRequest } from "@dailytracker/shared";
import { AppError } from "../../middleware/error.js";
import * as groupsRepo from "../groups/groups.repo.js";
import * as repo from "./messages.repo.js";

const groupIdFor = async (hexCode: string): Promise<number> => {
  const group = await groupsRepo.findByHex(hexCode);
  if (!group) throw new AppError(404, "GROUP_NOT_FOUND", "No group has that code");
  return group.id;
};

export async function list(hexCode: string): Promise<MessagesResponse> {
  return { messages: await repo.list(await groupIdFor(hexCode)) };
}

export async function send(
  hexCode: string,
  memberId: number,
  input: SendMessageRequest,
): Promise<MessagesResponse> {
  const message = await repo.create(
    await groupIdFor(hexCode),
    memberId,
    input.body,
  );
  return { messages: [message] };
}
