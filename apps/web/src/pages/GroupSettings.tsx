// Owner-only page for enabling the group's games.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { GameInfo } from "@dailytracker/shared";
import { api } from "../api/client";
import { GamePicker } from "../components/GamePicker";
import { MemberList } from "../components/MemberList";
import { useGroup } from "../hooks/useGroup";

type Props = { token: string };

export function GroupSettings({ token }: Props) {
  const { hex = "" } = useParams();
  const { group, error: groupError, reload } = useGroup(hex, token);
  const [catalog, setCatalog] = useState<GameInfo[]>([]);
  const [enabled, setEnabled] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.getGames().then((data) => setCatalog(data.games)).catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    if (group) setEnabled(new Set(group.games.map((game) => game.slug)));
  }, [group]);

  if (groupError) return <main><p className="error">{groupError}</p></main>;
  if (!group) return <main><p>Loading…</p></main>;
  if (!group.isOwner) return <main><p className="error">Only the owner can change settings.</p><Link to={`/g/${hex}`}>Back</Link></main>;

  const toggle = (slug: string): void => {
    const next = new Set(enabled);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    setEnabled(next);
  };

  const save = async (): Promise<void> => {
    setError("");
    try {
      await api.setGroupGames(hex, {
        games: catalog.map((game) => ({ slug: game.slug, isActive: enabled.has(game.slug) })),
      });
      setMessage("Saved.");
      reload();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <main>
      <h1>Group settings</h1>
      <p>{group.group.name}</p>
      <GamePicker catalog={catalog} enabled={enabled} onToggle={toggle} />
      <button type="button" onClick={() => void save()}>Save games</button>
      {message && <p>{message}</p>}
      {error && <p className="error">{error}</p>}
      <MemberList members={group.members} />
      <p><Link to={`/g/${hex}`}>Back to group</Link></p>
    </main>
  );
}
