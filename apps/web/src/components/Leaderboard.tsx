// Day/week/all-time rankings for a selected game.

import { useEffect, useState } from "react";
import type { GameInfo, LeaderboardRow, Period } from "@dailytracker/shared";
import { api } from "../api/client";

type Props = {
  hex: string;
  games: GameInfo[];
};

export function Leaderboard({ hex, games }: Props) {
  const [game, setGame] = useState(games[0]?.slug ?? "");
  const [period, setPeriod] = useState<Period>("all");
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!game && games[0]) setGame(games[0].slug);
  }, [game, games]);

  useEffect(() => {
    if (!game) return;
    api
      .getLeaderboard(hex, { game, period })
      .then((data) => {
        setRows(data.rows);
        setError("");
      })
      .catch((err: Error) => setError(err.message));
  }, [hex, game, period]);

  if (!games.length) return <p>Enable a game in settings to see rankings.</p>;

  return (
    <section>
      <h2>Leaderboard</h2>
      <div className="actions">
        <label>
          Game
          <select value={game} onChange={(e) => setGame(e.target.value)}>
            {games.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Period
          <select value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
            <option value="day">Today</option>
            <option value="week">Week</option>
            <option value="all">All time</option>
          </select>
        </label>
      </div>
      {error && <p className="error">{error}</p>}
      {!rows.length ? (
        <p>No scores for this view yet.</p>
      ) : (
        <ol>
          {rows.map((row) => (
            <li key={row.memberId}>
              {row.displayName}: {row.score.toFixed(2)} ({row.entries})
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
