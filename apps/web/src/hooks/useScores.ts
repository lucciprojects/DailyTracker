// Loads a group's full score history and handles uploads.

import { useCallback, useEffect, useState } from "react";
import type { ScoreEntry } from "@dailytracker/shared";
import { api } from "../api/client";

export function useScores(hex: string | undefined, token: string) {
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async (): Promise<void> => {
    if (!hex || !token) return;
    try {
      const data = await api.getGroupScores(hex, { period: "all" });
      setScores(data.scores);
      setError("");
    } catch (err) {
      setError((err as Error).message);
    }
  }, [hex, token]);

  useEffect(() => {
    void load();
  }, [load]);

  const submit = async (rawPaste: string, playDate: string): Promise<boolean> => {
    setError("");
    try {
      await api.uploadScore({ rawPaste, playDate });
      await load();
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    }
  };

  return { scores, error, submit };
}
