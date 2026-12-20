// Adds the resolved member to Express requests.

import type { Member } from "@dailytracker/shared";

declare global {
  namespace Express {
    interface Request {
      member?: Member;
    }
  }
}
