// Home page: play links, paste/upload, today's scores, and personal averages.

import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import { PasteForm } from "../components/PasteForm";
import { ScoreCard } from "../components/ScoreCard";

const localDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const todayStr = () => localDate(new Date());
const daysAgoStr = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return localDate(d);
};

const fmt = (n: number) => {
  const r = Math.round(n * 100) / 100;
  return Number.isInteger(r) ? String(r) : r.toFixed(2);
};

export function Home() {
  const qc = useQueryClient();
  const gamesQ = useQuery({ queryKey: ["games"], queryFn: () => api.getGames() });
  const scoresQ = useQuery({ queryKey: ["myScores"], queryFn: () => api.getMyScores() });
  const hiddenQ = useQuery({ queryKey: ["hiddenGames"], queryFn: () => api.getHiddenGames() });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [openPaste, setOpenPaste] = useState<string | null>(null);
  const [showAverages, setShowAverages] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const uploadRef = useRef<HTMLDivElement | null>(null);

  const games = gamesQ.data?.games ?? [];
  const scores = scoresQ.data?.scores ?? [];
  const hidden = new Set(hiddenQ.data ?? []);
  const visibleGames = games.filter((g) => !hidden.has(g.slug));
  const today = todayStr();
  const weekFrom = daysAgoStr(6);

  const todayByGame = useMemo(() => {
    const map = new Map<string, (typeof scores)[number]>();
    for (const s of scores) {
      if (s.playDate !== today) continue;
      if (!map.has(s.gameSlug)) map.set(s.gameSlug, s); // newest first
    }
    return map;
  }, [scores, today]);

  const statsByGame = useMemo(() => {
    const map = new Map<string, { weekAvg: number | null; weekCount: number; allAvg: number | null; allCount: number }>();
    for (const g of games) {
      const all = scores.filter((s) => s.gameSlug === g.slug);
      const week = all.filter((s) => s.playDate >= weekFrom);
      const avg = (arr: typeof all) => (arr.length ? arr.reduce((a, b) => a + b.scoreValue, 0) / arr.length : null);
      map.set(g.slug, { weekAvg: avg(week), weekCount: week.length, allAvg: avg(all), allCount: all.length });
    }
    return map;
  }, [games, scores, weekFrom]);

  const openUpload = () => {
    setShowUpload(true);
    setTimeout(() => uploadRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const submit = async (rawPaste: string, playDate: string): Promise<boolean> => {
    setError("");
    setMessage("");
    try {
      const result = await api.uploadScore({ rawPaste, playDate });
      setMessage(`Saved ${result.score.gameSlug} score (${result.score.scoreValue}).`);
      await qc.invalidateQueries({ queryKey: ["myScores"] });
      await qc.invalidateQueries({ queryKey: ["scores"] });
      await qc.invalidateQueries({ queryKey: ["leaderboard"] });
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    }
  };

  const loading = gamesQ.isLoading || scoresQ.isLoading || hiddenQ.isLoading;
  const loadError = (gamesQ.error as Error | null)?.message || (scoresQ.error as Error | null)?.message || (hiddenQ.error as Error | null)?.message || "";

  return (
    <div className="stack">
      {loadError && <p className="error">{loadError}</p>}

      {loading ? (
        <div className="card"><p className="muted" style={{ margin: 0 }}>Loading games…</p></div>
      ) : visibleGames.length === 0 ? (
        <div className="card"><p className="muted" style={{ margin: 0 }}>No games selected. <Link to="/settings">Choose games</Link>.</p></div>
      ) : (
        <div className="home-games">
          {visibleGames.map((g) => {
            const score = todayByGame.get(g.slug);
            const open = openPaste === g.slug;
            return (
              <div key={g.slug} className="card home-game-card">
                <div className="row between" style={{ alignItems: "flex-start", gap: ".75rem" }}>
                  <div>
                    <a className="game-name game-link" href={g.playUrl} target="_blank" rel="noreferrer" onClick={openUpload}>{g.name}</a>
                    <div className="game-sub">{g.scoreLabel}</div>
                  </div>
                  <div className="home-card-action">
                    {score ? (
                      <div className="home-score">
                        <div className="home-score-value">{fmt(score.scoreValue)}</div>
                        <div className="muted" style={{ fontSize: ".8rem" }}>today</div>
                      </div>
                    ) : (
                      <a className="play-btn" href={g.playUrl} target="_blank" rel="noreferrer" onClick={openUpload}>Play</a>
                    )}
                  </div>
                </div>

                <div className="row between wrap" style={{ marginTop: ".75rem", gap: ".5rem", minHeight: "38px" }}>
                  <div className="muted" style={{ fontSize: ".85rem" }}>
                    {score ? "Submitted today" : "Not played today"}
                  </div>
                  <div className="row" style={{ gap: ".5rem", minHeight: "38px" }}>
                    {score && (
                      <button type="button" className="small-btn" onClick={() => setOpenPaste(open ? null : g.slug)}>
                        {open ? "Hide paste" : "View paste"}
                      </button>
                    )}
                  </div>
                </div>

                {open && score && (
                  <div style={{ marginTop: ".75rem" }}>
                    <ScoreCard score={score} memberName="You" gameName={g.name} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="card stack" ref={uploadRef} style={ {marginTop: ".25rem"} }>
        <button
          type="button"
          className="avg-toggle"
          onClick={() => setShowUpload((v) => !v)}
          aria-expanded={showUpload}
        >
          <span>
            <div className="section-title" style={{ margin: 0 }}>Upload score</div>
            <div className="muted" style={{ marginTop: ".2rem", fontSize: ".9rem" }}>Paste once. It shows up in every group you're in.</div>
          </span>
          <span className="avg-chevron">{showUpload ? "▴" : "▾"}</span>
        </button>

        {showUpload && (
          <div>
            <PasteForm onSubmit={submit} />
            {message && <p className="success">{message}</p>}
            {error && <p className="error">{error}</p>}
          </div>
        )}
      </div>

      <div className="card stack" style={ {marginTop: ".25rem"} }>
        <button
          type="button"
          className="avg-toggle"
          onClick={() => setShowAverages((v) => !v)}
          aria-expanded={showAverages}
        >
          <span>
            <div className="section-title" style={{ margin: 0 }}>Your averages</div>
            <div className="muted" style={{ marginTop: ".2rem", fontSize: ".9rem" }}>Weekly and all-time by game</div>
          </span>
          <span className="avg-chevron">{showAverages ? "▴" : "▾"}</span>
        </button>

        {showAverages && (
          loading ? (
            <p className="muted" style={{ margin: 0 }}>Loading…</p>
          ) : visibleGames.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>No games selected. <Link to="/settings">Choose games</Link>.</p>
          ) : (
            <div className="avg-list">
              <div className="avg-row avg-head"><span>Game</span><span>Week</span><span>All time</span></div>
              {visibleGames.map((g) => {
                const st = statsByGame.get(g.slug);
                return (
                  <div key={g.slug} className="avg-row">
                    <span className="avg-game">{g.name}</span>
                    <span className="muted">{st?.weekAvg != null ? `${fmt(st.weekAvg)} (${st.weekCount})` : "—"}</span>
                    <span className="muted">{st?.allAvg != null ? `${fmt(st.allAvg)} (${st.allCount})` : "—"}</span>
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>
    </div>
  );
}
