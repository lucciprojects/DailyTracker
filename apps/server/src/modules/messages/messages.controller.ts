// HTTP layer for group chat.

import type { NextFunction, Request, Response } from "express";
import type { SendMessageRequest } from "@dailytracker/shared";
import * as service from "./messages.service.js";

export async function list(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    res.json(await service.list(req.params.hex));
  } catch (err) {
    next(err);
  }
}

export async function send(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    res
      .status(201)
      .json(await service.send(req.params.hex, req.member!.id, req.body as SendMessageRequest));
  } catch (err) {
    next(err);
  }
}
