// Group routes. Auth required.

import { Router } from "express";
import { loadMember, requireMemberOfGroup, requireOwner } from "../../middleware/member.js";
import { validateBody } from "../../middleware/validate.js";
import * as controller from "./groups.controller.js";
import {
  createGroupSchema,
  joinGroupSchema,
  setGamesSchema,
} from "./groups.schema.js";

export const groupsRoutes = Router();

groupsRoutes.post("/", loadMember, validateBody(createGroupSchema), controller.create);
groupsRoutes.post("/join", loadMember, validateBody(joinGroupSchema), controller.join);
groupsRoutes.get("/mine", loadMember, controller.mine);
groupsRoutes.get("/:hex", loadMember, requireMemberOfGroup, controller.detail);
groupsRoutes.get("/:hex/scores", loadMember, requireMemberOfGroup, controller.scores);
groupsRoutes.get(
  "/:hex/leaderboard",
  loadMember,
  requireMemberOfGroup,
  controller.leaderboard,
);
groupsRoutes.put(
  "/:hex/games",
  loadMember,
  requireOwner,
  validateBody(setGamesSchema),
  controller.setGames,
);
