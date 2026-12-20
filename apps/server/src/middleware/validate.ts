// Validates req.body with a zod schema and passes the parsed value on.

import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";
import { AppError } from "./error.js";

export const validateBody =
  (schema: ZodSchema) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(new AppError(400, "INVALID_REQUEST", result.error.issues[0]?.message));
      return;
    }
    req.body = result.data;
    next();
  };
