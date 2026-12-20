// Zod schema for sending a chat message.

import { z } from "zod";

export const sendMessageSchema = z.object({
  body: z.string().min(1).max(2000),
});
