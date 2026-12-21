// Loads the logged-in member from the session.

import { useEffect, useState } from "react";
import type { Member } from "@dailytracker/shared";
import { api } from "../api/client";

export function useMember() {
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .me()
      .then((data) => setMember(data.member))
      .catch(() => setMember(null))
      .finally(() => setLoading(false));
  }, []);

  const logout = async (): Promise<void> => {
    await api.logout().catch(() => {});
    setMember(null);
  };

  return { member, loading, logout };
}
