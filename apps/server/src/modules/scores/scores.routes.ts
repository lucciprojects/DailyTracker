// Score routes plus the separate personal-history mount under /api/members.

import { Router } from "express";
import { loadMember } from "../../middleware/member.js";
import { validateBody } from "../../middleware/validate.js";
import * as controller from "./scores.controller.js";
import { previewSchema, uploadSchema } from "./scores.schema.js";

export const scoresRoutes = Router();
scoresRoutes.post("/preview", validateBody(previewSchema), controller.preview);
scoresRoutes.post("/", loadMember, validateBody(uploadSchema), controller.upload);

export const memberScoresRoutes = Router();
memberScoresRoutes.get("/me/scores", loadMember, controller.myScores);
