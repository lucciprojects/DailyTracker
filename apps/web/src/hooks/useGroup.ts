// Loads group detail, active games, members and viewer role.

import { useCallback, useEffect, useState } from "react";
import type { GroupResponse } from "@dailytracker/shared";
import { api } from "../api/client";

export function useGroup(hex: string | undefined) {
  const [group, setGroup] = useState<GroupResponse | null>(null);
  const [error, setError] = useState("");

  const load = useCallback((): void => {
    if (!hex) return;
    api
      .getGroup(hex)
      .then((data) => {
        setGroup(data);
        setError("");
      })
      .catch((err: Error) => setError(err.message));
  }, [hex]);

  useEffect(load, [load]);

  return { group, error, reload: load };
}
