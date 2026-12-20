// Resolves the member token and guards group routes.

import type { NextFunction, Request, Response } from "express";
import * as groupsRepo from "../modules/groups/groups.repo.js";
import * as membershipRepo from "../modules/groups/membership.repo.js";
import { getByToken } from "../modules/members/members.service.js";
import { AppError } from "./error.js";

export async function loadMember(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.header("x-member-token");
    if (!token) {
      next(new AppError(401, "MISSING_MEMBER_TOKEN", "Send an x-member-token header"));
      return;
    }

    const member = await getByToken(token);
    if (!member) {
      next(new AppError(401, "UNKNOWN_MEMBER_TOKEN", "Unknown member token"));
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
