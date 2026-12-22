// Group page: game cards, period filter, leaderboard, scores and chat.

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { Period } from "@dailytracker/shared";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import { ChatPanel } from "../components/ChatPanel";
import { DayTimeline } from "../components/DayTimeline";
import { Leaderboard } from "../components/Leaderboard";
import { useGroup } from "../hooks/useGroup";
import { useMember } from "../hooks/useMember";
import { useScores } from "../hooks/useScores";

const localDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const todayStr = () => localDate(new Date());
const daysAgoStr = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return localDate(d);
};

export function GroupHome() {
  const { hex = "" } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const { member } = useMember();
  const { group, error: groupError, loading, reload } = useGroup(hex);
  const { scores, error: scoresError } = useScores(hex, Boolean(group));
  const [game, setGame] = useState("");
  const [period, setPeriod] = useState<Period>("day");
  const [copied, setCopied] = useState(false);
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState("");
  const [actionError, setActionError] = useState("");
  const autoJoinTried = useRef("");

  const notMember = Boolean(groupError && (groupError.includes("Join this group first") || groupError.includes("NOT_A_MEMBER")));

  useEffect(() => {
    if (!game && group?.games[0]) setGame(group.games[0].slug);
  }, [game, group]);

  const join = async () => {
    setJoining(true);
    setJoinError("");
    try {
      await api.joinGroup({ hexCode: hex.toUpperCase() });
      await reload();
      await qc.invalidateQueries({ queryKey: ["scores", hex] });
      await qc.invalidateQueries({ queryKey: ["messages", hex] });
      await qc.invalidateQueries({ queryKey: ["myGroups"] });
    } catch (err) {
      setJoinError((err as Error).message);
    } finally {
      setJoining(false);
    }
  };

  useEffect(() => {
    if (!notMember || joining || joinError) return;
    if (autoJoinTried.current === hex) return;
    autoJoinTried.current = hex;
    void join();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notMember, joining, joinError, hex]);

  if (loading) return <main className="page"><p className="muted">Loading…</p></main>;
  if (notMember) {
    return (
      <main className="page">
        <div className="card stack">
          <h1 style={{ margin: 0 }}>Join group</h1>
          <p className="muted" style={{ margin: 0 }}>You were invited to group <strong>{hex.toUpperCase()}</strong>.</p>
          {joinError && <p className="error">{joinError}</p>}
          <div className="row">
            <button type="button" onClick={() => void join()} disabled={joining}>{joining ? "Joining…" : "Join group"}</button>
            <Link className="btn-pill" to="/groups">Back</Link>
          </div>
        </div>
        <footer className="page-footer"><a href="#/privacy">Privacy Policy</a> · <a href="#/terms">Terms of Service</a></footer>
      </main>
    );
  }
  if (groupError) return <main className="page"><p className="error">{groupError}</p><Link to="/groups">Back</Link></main>;
  if (!group) return <main className="page"><p className="muted">Loading…</p></main>;

  const today = todayStr();
  const doneToday = new Set(
    scores.filter((s) => s.memberId === member?.id && s.playDate === today).map((s) => s.gameSlug),
  );

  const filtered = scores.filter((s) => {
    if (game && s.gameSlug !== game) return false;
    if (period === "day") return s.playDate === today;
    if (period === "week") return s.playDate >= daysAgoStr(6);
    return true;
  });

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/g/${group.group.hexCode}`;
    const text = `Join my daily game group on Battle!!!\n${url}\n\nGroup code: ${group.group.hexCode}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const leave = async () => {
    if (!confirm(`Leave ${group.group.name}?`)) return;
    setActionError("");
    try {
      await api.leaveGroup(hex);
      await qc.invalidateQueries({ queryKey: ["myGroups"] });
      nav("/groups");
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  return (
    <main className="page">
      <div className="topbar">
        <Link className="btn-pill" to="/groups">‹ Groups</Link>
        <div className="row" style={{ gap: ".5rem" }}>
          {group.isOwner
            ? <Link className="btn-pill" to={`/g/${hex}/settings`}>Settings</Link>
            : <button type="button" className="btn-pill btn-pill-muted" onClick={() => void leave()}>Leave</button>}
        </div>
      </div>

      <div className="card group-hero">
        <div className="row between wrap" style={{ alignItems: "flex-start" }}>
          <div>
            <div className="group-title">{group.group.name}</div>
          </div>
          <button type="button" className="secondary" onClick={() => void share()}>{copied ? "Copied!" : "Share group"}</button>
        </div>
        <div className="group-code">Code: {group.group.hexCode}</div>
      </div>

      {actionError && <p className="error">{actionError}</p>}

      <div className="stack">
        <div className="game-cards">
          {group.games.length ? group.games.map((g) => {
            const done = doneToday.has(g.slug);
            return (
              <button
                key={g.slug}
                type="button"
                className={`game-card ${game === g.slug ? "active" : ""}`}
                onClick={() => setGame(g.slug)}
              >
                <div className="row between" style={{ alignItems: "flex-start", gap: ".5rem" }}>
                  <div className="game-name">{g.name}</div>
                  <span className={`status-dot ${done ? "done" : "todo"}`} title={done ? "Done today" : "Not done today"} />
                </div>
                <div className="game-sub">{g.scoreLabel}</div>
              </button>
            );
          }) : <p className="muted">No games enabled yet. {group.isOwner ? "Open settings to enable games." : ""}</p>}
        </div>

        <div className="period-row">
          {([
            ["day", "Today"],
            ["week", "Week"],
            ["all", "All time"],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`period-btn ${period === value ? "active" : ""}`}
              onClick={() => setPeriod(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {scoresError && <p className="error">{scoresError}</p>}
      <div className="card"><Leaderboard hex={hex} game={game} period={period} /></div>
      <div className="card"><DayTimeline scores={filtered} members={group.members} games={group.games} game={game} /></div>
      <div className="card"><ChatPanel hex={hex} /></div>

      <Link className="fab-upload" to="/upload" aria-label="Upload score">+ Upload</Link>
      <footer className="page-footer"><a href="#/privacy">Privacy Policy</a> · <a href="#/terms">Terms of Service</a></footer>
    </main>
  );
}
