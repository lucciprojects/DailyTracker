// Loads the logged-in member from Supabase auth.

import { useEffect, useState } from "react";
import type { Member } from "@dailytracker/shared";
import { supabase } from "../lib/supabase";

function toMember(user: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null): Member | null {
  if (!user) return null;
  const meta = user.user_metadata ?? {};
  return {
    id: user.id,
    displayName: (meta.full_name as string) || (meta.name as string) || user.email?.split("@")[0] || "Player",
    email: user.email,
    avatarUrl: (meta.avatar_url as string) ?? null,
  };
}

function cleanAuthUrl() {
  const pending = sessionStorage.getItem("pendingPath");
  if (pending) sessionStorage.removeItem("pendingPath");
  // remove oauth params/hash tokens, keep app on HashRouter route
  const url = new URL(window.location.href);
  url.searchParams.delete("code");
  url.searchParams.delete("state");
  const nextHash = pending ? `#${pending}` : "#/groups";
  window.history.replaceState({}, "", `${url.pathname}${url.search}${nextHash}`);
}

export function useMember() {
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const hasCallback = window.location.hash.includes("access_token=") || window.location.search.includes("code=");

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setMember(toMember(data.session?.user ?? null));
      if (hasCallback && data.session) cleanAuthUrl();
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setMember(toMember(session?.user ?? null));
      setLoading(false);
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const logout = async (): Promise<void> => {
    await supabase.auth.signOut();
    setMember(null);
  };

  return { member, loading, logout };
}
