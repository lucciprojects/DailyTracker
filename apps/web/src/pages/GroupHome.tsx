// Group page: game cards, period filter, leaderboard, scores and chat.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Period } from "@dailytracker/shared";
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
  const { group, error: groupError } = useGroup(hex);
  const { scores, error: scoresError } = useScores(hex);
  const [game, setGame] = useState("");
  const [period, setPeriod] = useState<Period>("day");

  useEffect(() => {
    if (!game && group?.games[0]) setGame(group.games[0].slug);
  }, [game, group]);

  if (groupError) {
    return <main className="page"><p className="error">{groupError}</p><Link to="/groups">Back</Link></main>;
  }
  if (!group) return <main className="page"><p className="muted">Loading…</p></main>;

  const filtered = scores.filter((s) => {
    if (game && s.gameSlug !== game) return false;
    if (period === "day") return s.playDate === todayStr();
    if (period === "week") return s.playDate >= daysAgoStr(6);
    return true;
  });

  return (
    <main className="page">
      <div className="topbar">
        <Link to="/groups">‹ Groups</Link>
        <div className="brand">{group.group.name}</div>
        {group.isOwner ? <Link to={`/g/${hex}/settings`}>Settings</Link> : <span />}
      </div>

      <div className="card">
        <div className="muted">Group code</div>
        <div style={{ fontSize: "1.4rem", fontWeight: 700, letterSpacing: "0.08em" }}>{group.group.hexCode}</div>
        <div className="muted" style={{ marginTop: ".5rem" }}>
          {group.members.map((m) => m.displayName).join(", ")}
        </div>
      </div>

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
