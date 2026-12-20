// Loads group detail, active games, members and viewer role.

import { useEffect, useState } from "react";
import type { GroupResponse } from "@dailytracker/shared";
import { api } from "../api/client";

export function useGroup(hex: string | undefined, token: string) {
  const [group, setGroup] = useState<GroupResponse | null>(null);
  const [error, setError] = useState("");

  const load = (): void => {
    if (!hex || !token) return;
    api
      .getGroup(hex)
      .then(setGroup)
      .catch((err: Error) => setError(err.message));
  };

  useEffect(load, [hex, token]);

  return { group, error, reload: load };
}
