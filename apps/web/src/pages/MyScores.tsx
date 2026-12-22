// Personal score history by game with period filters and stats.

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { GameInfo, Period } from "@dailytracker/shared";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import { ScoreCard } from "../components/ScoreCard";

const localDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const todayStr = () => localDate(new Date());
const daysAgoStr = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return localDate(d);
};
const labelDay = (d: string) => (d === todayStr() ? "Today" : d);

function stat(values: number[], lowerIsBetter: boolean) {
  if (!values.length) return null;
  const sum = values.reduce((a, b) => a + b, 0);
  const best = lowerIsBetter ? Math.min(...values) : Math.max(...values);
  const worst = lowerIsBetter ? Math.max(...values) : Math.min(...values);
  return { best, worst, avg: sum / values.length, count: values.length };
}

function StatsBlock({ title, values, lowerIsBetter }: { title: string; values: number[]; lowerIsBetter: boolean }) {
  const s = stat(values, lowerIsBetter);
  return (
    <div className="card" style={{ margin: 0 }}>
      <div className="muted" style={{ marginBottom: ".5rem" }}>{title}</div>
      {!s ? (
        <div className="muted">No scores yet.</div>
      ) : (
        <div className="stats-grid">
          <div><div className="stat-num">{Number(s.best.toFixed(2))}</div><div className="muted">Best</div></div>
          <div><div className="stat-num">{Number(s.avg.toFixed(2))}</div><div className="muted">Average</div></div>
          <div><div className="stat-num">{Number(s.worst.toFixed(2))}</div><div className="muted">Worst</div></div>
        </div>
      )}
    </div>
  );
}

export function MyScores() {
  const scoresQ = useQuery({ queryKey: ["myScores"], queryFn: () => api.getMyScores() });
  const gamesQ = useQuery({ queryKey: ["games"], queryFn: () => api.getGames() });
  const [game, setGame] = useState("");
  const [period, setPeriod] = useState<Period>("day");

  const scores = scoresQ.data?.scores ?? [];
  const games = gamesQ.data?.games ?? [];
  const error = (scoresQ.error as Error | null)?.message || (gamesQ.error as Error | null)?.message || "";
  const loading = scoresQ.isLoading || gamesQ.isLoading;

  const playedGames = useMemo(() => {
    const played = new Set(scores.map((s) => s.gameSlug));
    const known = games.filter((g) => played.has(g.slug));
    for (const slug of played) {
      if (!known.find((g) => g.slug === slug)) known.push({ slug, name: slug, scoreLabel: "score", lowerIsBetter: true });
    }
    return known;
  }, [scores, games]);

  useEffect(() => {
    if (!game && playedGames[0]) setGame(playedGames[0].slug);
  }, [game, playedGames]);

  const selected = games.find((g) => g.slug === game) ?? playedGames.find((g) => g.slug === game);
  const lowerIsBetter = selected?.lowerIsBetter ?? true;
  const gameScores = scores.filter((s) => s.gameSlug === game);
  const weekScores = gameScores.filter((s) => s.playDate >= daysAgoStr(6));
  const filtered = gameScores.filter((s) => {
    if (period === "day") return s.playDate === todayStr();
    if (period === "week") return s.playDate >= daysAgoStr(6);
    return true;
  });

  return (
    <main className="page">
      <div className="topbar">
        <Link className="btn-pill" to="/groups">‹ Groups</Link>
        <div className="brand">Your scores</div>
        <span />
      </div>
      {error && <p className="error">{error}</p>}

      {loading ? (
        <div className="card"><p className="muted">Loading…</p></div>
      ) : !playedGames.length ? (
        <div className="card"><p className="muted">No scores yet. Use the Upload tab.</p></div>
      ) : (
        <div className="stack">
          <div className="game-cards">
            {playedGames.map((g) => (
              <button
                key={g.slug}
                type="button"
                className={`game-card ${game === g.slug ? "active" : ""}`}
                onClick={() => setGame(g.slug)}
              >
                <div className="game-name">{g.name}</div>
                <div className="game-sub">{g.scoreLabel}</div>
              </button>
            ))}
          </div>

          <div className="period-row">
            {([
              ["day", "Today"],
              ["week", "Week"],
              ["all", "All time"],
            ] as const).map(([value, label]) => (
              <button key={value} type="button" className={`period-btn ${period === value ? "active" : ""}`} onClick={() => setPeriod(value)}>
                {label}
              </button>
            ))}
          </div>

          <div className="stats-grid-wrap">
            <StatsBlock title="This week" values={weekScores.map((s) => s.scoreValue)} lowerIsBetter={lowerIsBetter} />
            <StatsBlock title="All time" values={gameScores.map((s) => s.scoreValue)} lowerIsBetter={lowerIsBetter} />
          </div>

          <div className="card stack">
            <h2 className="section-title">Scores</h2>
            {!filtered.length ? (
              <p className="muted">No scores for this view.</p>
            ) : (
              filtered.map((score) => (
                <div className="score-card" key={score.id}>
                  <div className="muted" style={{ fontSize: ".9rem" }}>{labelDay(score.playDate)}</div>
                  <ScoreCard score={score} memberName="You" gameName={selected?.name ?? score.gameSlug} />
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <Link className="fab-upload" to="/upload" aria-label="Upload score">+ Upload</Link>
      <footer className="page-footer"><a href="#/privacy">Privacy Policy</a> · <a href="#/terms">Terms of Service</a></footer>
    </main>
  );
}
