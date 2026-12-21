// Session auth and group guards.

import type { NextFunction, Request, Response } from "express";
import * as groupsRepo from "../modules/groups/groups.repo.js";
import * as membershipRepo from "../modules/groups/membership.repo.js";
import { memberFromRequest } from "../modules/auth/auth.service.js";
import { AppError } from "./error.js";

export async function loadMember(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const member = await memberFromRequest(req);
    if (!member) {
      next(new AppError(401, "NOT_LOGGED_IN", "Please log in"));
      return;
    }
    req.member = member;
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireMemberOfGroup(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const group = await groupsRepo.findByHex(req.params.hex);
    if (!group) {
      next(new AppError(404, "GROUP_NOT_FOUND", "No group has that code"));
      return;
    }
    if (!(await membershipRepo.isActive(group.id, req.member!.id))) {
      next(new AppError(403, "NOT_A_MEMBER", "Join this group first"));
      return;
    }
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireOwner(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const group = await groupsRepo.findByHex(req.params.hex);
    if (!group) {
      next(new AppError(404, "GROUP_NOT_FOUND", "No group has that code"));
      return;
    }
    if (group.ownerMemberId !== req.member!.id) {
      next(new AppError(403, "OWNER_ONLY", "Only the group owner can do that"));
      return;
    }
    next();
  } catch (err) {
    next(err);
  }
}
