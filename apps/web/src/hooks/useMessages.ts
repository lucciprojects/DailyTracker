// Fetches and sends group chat messages.

import { useCallback, useEffect, useState } from "react";
import type { Message } from "@dailytracker/shared";
import { api } from "../api/client";

export function useMessages(hex: string | undefined, token: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async (): Promise<void> => {
    if (!hex || !token) return;
    try {
      setMessages((await api.getMessages(hex)).messages);
      setError("");
    } catch (err) {
      setError((err as Error).message);
    }
  }, [hex, token]);

  useEffect(() => {
    void load();
  }, [load]);

  const send = async (body: string): Promise<boolean> => {
    if (!hex) return false;
    try {
      await api.sendMessage(hex, { body });
      await load();
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    }
  };

  return { messages, error, send, reload: load };
}
