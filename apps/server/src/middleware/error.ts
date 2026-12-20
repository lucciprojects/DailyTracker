// One place that turns errors into the shared ErrorResponse shape.

import type { NextFunction, Request, Response } from "express";
import type { ErrorResponse } from "@dailytracker/shared";
import { ZodError } from "zod";
import { UnparseablePasteError } from "../modules/games/types.js";

export class AppError extends Error {
  constructor(
    public status: number,
    public code: string,
    message?: string,
  ) {
    super(message ?? code);
  }
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ error: "NOT_FOUND" } satisfies ErrorResponse);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    const body: ErrorResponse = { error: err.code, message: err.message };
    res.status(err.status).json(body);
    return;
  }

  if (err instanceof UnparseablePasteError) {
    const body: ErrorResponse = {
      error: "UNPARSEABLE_PASTE",
      message: err.message,
      gameSlug: err.slug,
    };
    res.status(422).json(body);
    return;
  }

  if (err instanceof ZodError) {
    const body: ErrorResponse = {
      error: "INVALID_QUERY",
      message: err.issues[0]?.message,
    };
    res.status(400).json(body);
    return;
  }

  console.error(err);
  res.status(500).json({ error: "INTERNAL_ERROR" } satisfies ErrorResponse);
}
