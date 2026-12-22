// Fetches and sends group chat messages.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export function useMessages(hex: string | undefined) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["messages", hex],
    queryFn: () => api.getMessages(hex!),
    enabled: Boolean(hex),
  });

  const mutation = useMutation({
    mutationFn: (body: string) => api.sendMessage(hex!, { body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["messages", hex] }),
  });

  const send = async (body: string): Promise<boolean> => {
    try {
      await mutation.mutateAsync(body);
      return true;
    } catch {
      return false;
    }
  };

  return {
    messages: query.data?.messages ?? [],
    error: (query.error instanceof Error ? query.error.message : "") || (mutation.error instanceof Error ? mutation.error.message : ""),
    loading: query.isLoading,
    send,
    reload: () => query.refetch(),
  };
}
