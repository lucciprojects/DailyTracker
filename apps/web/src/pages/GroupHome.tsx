// Group page: game cards, period filter, leaderboard, scores and chat.

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { Period } from "@dailytracker/shared";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import { ChatPanel } from "../components/ChatPanel";
import { DayTimeline } from "../components/DayTimeline";
import { Leaderboard } from "../components/Leaderboard";
import { useGroup } from "../hooks/useGroup";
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
  const { group, error: groupError, loading, reload } = useGroup(hex);
  const { scores, error: scoresError } = useScores(hex);
  const [game, setGame] = useState("");
  const [period, setPeriod] = useState<Period>("day");
  const [copied, setCopied] = useState(false);
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (!game && group?.games[0]) setGame(group.games[0].slug);
  }, [game, group]);

  useEffect(() => {
    if (!groupError || joining || joinError) return;
    const notMember = groupError.includes("Join this group first") || groupError.includes("NOT_A_MEMBER");
    if (!notMember) return;
    let cancelled = false;
    (async () => {
      setJoining(true);
      setJoinError("");
      try {
        await api.joinGroup({ hexCode: hex.toUpperCase() });
        if (cancelled) return;
        await reload();
        await qc.invalidateQueries({ queryKey: ["scores", hex] });
        await qc.invalidateQueries({ queryKey: ["messages", hex] });
        await qc.invalidateQueries({ queryKey: ["myGroups"] });
      } catch (err) {
        if (!cancelled) setJoinError((err as Error).message);
      } finally {
        if (!cancelled) setJoining(false);
      }
    })();
    return () => { cancelled = true; };
  }, [groupError, joining, joinError, hex, reload, qc]);

  if (loading || joining) {
    return <main className="page"><p className="muted">{joining ? "Joining group…" : "Loading…"}</p></main>;
  }
  if (groupError) {
    if (joinError) return (
      <main className="page">
        <p className="error">{joinError}</p>
        <div className="row"><button type="button" onClick={() => { setJoinError(""); void reload(); }}>Try again</button><Link to="/groups">Back</Link></div>
      </main>
    );
    return <main className="page"><p className="error">{groupError}</p><Link to="/groups">Back</Link></main>;
  }
  if (!group) return <main className="page"><p className="muted">Loading…</p></main>;

  const filtered = scores.filter((s) => {
    if (game && s.gameSlug !== game) return false;
    if (period === "day") return s.playDate === todayStr();
    if (period === "week") return s.playDate >= daysAgoStr(6);
    return true;
  });

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/g/${group.group.hexCode}`;
    const text = `Join my daily game group on DailyTracker!!!\n${url}\n\nGroup code: ${group.group.hexCode}`;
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
        <Link to="/groups">‹ Groups</Link>
        <div className="row" style={{ gap: ".75rem" }}>
          <Link to="/upload">Upload</Link>
          {group.isOwner ? <Link to={`/g/${hex}/settings`}>Settings</Link> : <button type="button" className="link-btn" onClick={() => void leave()}>Leave</button>}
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
          {group.games.length ? group.games.map((g) => (
            <button
              key={g.slug}
              type="button"
              className={`game-card ${game === g.slug ? "active" : ""}`}
              onClick={() => setGame(g.slug)}
            >
              <div className="game-name">{g.name}</div>
              <div className="game-sub">{g.scoreLabel}</div>
            </button>
          )) : <p className="muted">No games enabled yet. {group.isOwner ? "Open settings to enable games." : ""}</p>}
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
    </main>
  );
}
