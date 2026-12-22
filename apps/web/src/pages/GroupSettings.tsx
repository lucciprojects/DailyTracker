// Owner-only page for group settings.

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { GameInfo } from "@dailytracker/shared";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import { GamePicker } from "../components/GamePicker";
import { MemberList } from "../components/MemberList";
import { useGroup } from "../hooks/useGroup";
import { useMember } from "../hooks/useMember";

export function GroupSettings() {
  const { hex = "" } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const { member } = useMember();
  const { group, error: groupError, reload } = useGroup(hex);
  const [catalog, setCatalog] = useState<GameInfo[]>([]);
  const [enabled, setEnabled] = useState<Set<string>>(new Set());
  const [name, setName] = useState("");
  const [editingName, setEditingName] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.getGames().then((data) => setCatalog(data.games)).catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    if (group) {
      setEnabled(new Set(group.games.map((game) => game.slug)));
      setName(group.group.name);
    }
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

  const saveGames = async (): Promise<void> => {
    setError(""); setMessage("");
    try {
      await api.setGroupGames(hex, { games: catalog.map((game) => ({ slug: game.slug, isActive: enabled.has(game.slug) })) });
      setMessage("Games saved.");
      await reload();
      await qc.invalidateQueries({ queryKey: ["group", hex] });
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const saveName = async (): Promise<boolean> => {
    setError(""); setMessage("");
    try {
      await api.renameGroup(hex, name);
      setMessage("Group name saved.");
      setEditingName(false);
      await reload();
      await qc.invalidateQueries({ queryKey: ["myGroups"] });
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    }
  };

  const removeMember = async (memberId: string): Promise<void> => {
    const m = group.members.find((x) => x.memberId === memberId);
    if (!confirm(`Remove ${m?.displayName ?? "this member"} from the group?`)) return;
    setError(""); setMessage("");
    try {
      await api.removeMember(hex, memberId);
      await reload();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const transferOwner = async (memberId: string): Promise<void> => {
    const m = group.members.find((x) => x.memberId === memberId);
    if (!confirm(`Make ${m?.displayName ?? "this member"} the owner? You will lose owner controls.`)) return;
    setError(""); setMessage("");
    try {
      await api.transferOwner(hex, memberId);
      await qc.invalidateQueries({ queryKey: ["group", hex] });
      await qc.invalidateQueries({ queryKey: ["myGroups"] });
      nav(`/g/${hex}`);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <main className="page">
      <div className="topbar">
        <Link className="btn-pill" to={`/g/${hex}`}>‹ Back</Link>
        <div className="brand">Settings</div>
        <span />
      </div>

      <div className="card stack">
        <div className="row between">
          <h2 className="section-title" style={{ margin: 0 }}>Group name</h2>
          {!editingName && <button type="button" className="small-btn" onClick={() => setEditingName(true)}>Edit</button>}
        </div>
        {!editingName ? (
          <div className="muted">{group.group.name}</div>
        ) : (
          <>
            <label>Group name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} /></label>
            <div className="row">
              <button type="button" onClick={() => void saveName()}>Save name</button>
              <button type="button" className="secondary" onClick={() => { setName(group.group.name); setEditingName(false); }}>Cancel</button>
            </div>
          </>
        )}
      </div>

      <div className="card stack">
        <GamePicker catalog={catalog} enabled={enabled} onToggle={toggle} />
        <button type="button" onClick={() => void saveGames()}>Save games</button>
      </div>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <div className="card">
        <MemberList
          members={group.members}
          isOwner={group.isOwner}
          currentMemberId={member?.id}
          onRemove={(id) => void removeMember(id)}
          onTransfer={(id) => void transferOwner(id)}
        />
      </div>
      <footer className="page-footer"><a href="#/privacy">Privacy Policy</a> · <a href="#/terms">Terms of Service</a></footer>
    </main>
  );
}
