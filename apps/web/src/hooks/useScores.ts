// Loads a group's score history and handles uploads.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export function useScores(hex: string | undefined, enabled = true) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["scores", hex],
    queryFn: () => api.getGroupScores(hex!, { period: "all" }),
    enabled: Boolean(hex) && enabled,
  });

  const mutation = useMutation({
    mutationFn: (args: { rawPaste: string; playDate: string }) => api.uploadScore(args),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["scores", hex] });
      await qc.invalidateQueries({ queryKey: ["leaderboard", hex] });
      await qc.invalidateQueries({ queryKey: ["myScores"] });
    },
  });

  const submit = async (rawPaste: string, playDate: string): Promise<boolean> => {
    try {
      await mutation.mutateAsync({ rawPaste, playDate });
      return true;
    } catch {
      return false;
    }
  };

  return {
    scores: query.data?.scores ?? [],
    error: (query.error instanceof Error ? query.error.message : "") || (mutation.error instanceof Error ? mutation.error.message : ""),
    loading: query.isLoading,
    submit,
    reload: () => query.refetch(),
  };
}
