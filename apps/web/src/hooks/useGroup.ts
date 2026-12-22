// Loads group detail, active games, members and viewer role.

import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";

export function useGroup(hex: string | undefined) {
  const query = useQuery({
    queryKey: ["group", hex],
    queryFn: () => api.getGroup(hex!),
    enabled: Boolean(hex),
  });
  const refetch = query.refetch;
  const reload = useCallback(() => refetch(), [refetch]);

  return {
    group: query.data ?? null,
    error: query.error instanceof Error ? query.error.message : "",
    loading: query.isLoading,
    reload,
  };
}
