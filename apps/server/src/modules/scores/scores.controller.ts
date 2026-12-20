// HTTP layer for score preview, upload and personal history.

import type { NextFunction, Request, Response } from "express";
import type { PreviewRequest, UploadScoreRequest } from "@dailytracker/shared";
import * as service from "./scores.service.js";

const send =
  (fn: (req: Request) => unknown | Promise<unknown>) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.json(await fn(req));
    } catch (err) {
      next(err);
    }
  };

export const preview = send((req) => service.preview(req.body as PreviewRequest));
export const upload = send((req) =>
  service.upload(req.body as UploadScoreRequest, req.member!.id),
);
export const myScores = send((req) => service.myScores(req.member!.id));
