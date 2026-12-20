// Chat routes. Both require an active member of the group.

import { Router } from "express";
import { loadMember, requireMemberOfGroup } from "../../middleware/member.js";
import { validateBody } from "../../middleware/validate.js";
import * as controller from "./messages.controller.js";
import { sendMessageSchema } from "./messages.schema.js";

export const messagesRoutes = Router();

messagesRoutes.get("/:hex/messages", loadMember, requireMemberOfGroup, controller.list);
messagesRoutes.post(
  "/:hex/messages",
  loadMember,
  requireMemberOfGroup,
  validateBody(sendMessageSchema),
  controller.send,
);
