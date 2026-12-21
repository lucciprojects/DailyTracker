// Owner-only page for enabling the group's games.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { GameInfo } from "@dailytracker/shared";
import { api } from "../api/client";
import { GamePicker } from "../components/GamePicker";
import { MemberList } from "../components/MemberList";
import { useGroup } from "../hooks/useGroup";

export function GroupSettings() {
  const { hex = "" } = useParams();
  const { group, error: groupError, reload } = useGroup(hex);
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

  if (groupError) return <main className="page"><p className="error">{groupError}</p></main>;
  if (!group) return <main className="page"><p className="muted">Loading…</p></main>;
  if (!group.isOwner) return <main className="page"><p className="error">Only the owner can change settings.</p><Link to={`/g/${hex}`}>Back</Link></main>;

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
    <main className="page">
      <div className="topbar">
        <Link to={`/g/${hex}`}>‹ Back</Link>
        <div className="brand">Settings</div>
        <span />
      </div>
      <div className="card stack">
        <p className="muted" style={{ margin: 0 }}>{group.group.name}</p>
        <GamePicker catalog={catalog} enabled={enabled} onToggle={toggle} />
        <button type="button" onClick={() => void save()}>Save games</button>
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
      </div>
      <div className="card"><MemberList members={group.members} /></div>
    </main>
  );
}
