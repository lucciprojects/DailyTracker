// Zod schemas for paste preview and score upload requests.

import { z } from "zod";

export const previewSchema = z.object({
  rawPaste: z.string().min(1).max(10000),
});

export const uploadSchema = z.object({
  rawPaste: z.string().min(1).max(10000),
  playDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  gameSlug: z.string().min(1).max(40).optional(),
});
