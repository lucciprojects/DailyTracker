// HTTP layer for groups.

import type { NextFunction, Request, Response } from "express";
import type {
  CreateGroupRequest,
  GroupScoresQuery,
  JoinGroupRequest,
  LeaderboardQuery,
  SetGamesRequest,
} from "@dailytracker/shared";
import * as service from "./groups.service.js";
import {
  groupScoresQuerySchema,
  leaderboardQuerySchema,
} from "./groups.schema.js";

export async function create(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    res
      .status(201)
      .json(await service.create(req.body as CreateGroupRequest, req.member!.id));
  } catch (err) {
    next(err);
  }
}

export async function join(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    res.json(await service.join(req.body as JoinGroupRequest, req.member!.id));
  } catch (err) {
    next(err);
  }
}

export async function mine(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    res.json(await service.mine(req.member!.id));
  } catch (err) {
    next(err);
  }
}

export async function detail(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    res.json(await service.getDetail(req.params.hex, req.member!.id));
  } catch (err) {
    next(err);
  }
}

export async function setGames(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    res.json(await service.setGames(req.params.hex, req.body as SetGamesRequest));
  } catch (err) {
    next(err);
  }
}

export async function scores(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = groupScoresQuerySchema.parse(req.query) as GroupScoresQuery;
    res.json(await service.getScores(req.params.hex, query));
  } catch (err) {
    next(err);
  }
}

export async function leaderboard(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = leaderboardQuerySchema.parse(req.query) as LeaderboardQuery;
    res.json(await service.getLeaderboard(req.params.hex, query));
  } catch (err) {
    next(err);
  }
}
