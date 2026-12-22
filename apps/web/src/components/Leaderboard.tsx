// Rankings for the selected game and period.

import { useQuery } from "@tanstack/react-query";
import type { Period } from "@dailytracker/shared";
import { api } from "../api/client";

type Props = {
  hex: string;
  game: string;
  period: Period;
};

export function Leaderboard({ hex, game, period }: Props) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["leaderboard", hex, game, period],
    queryFn: () => api.getLeaderboard(hex, { game, period }),
    enabled: Boolean(hex && game),
  });

  if (!game) return <p className="muted">Pick a game.</p>;

  const rows = data?.rows ?? [];
  return (
    <section className="stack">
      <h2 className="section-title">Leaderboard</h2>
      {error && <p className="error">{(error as Error).message}</p>}
      {isLoading ? (
        <p className="muted">Loading…</p>
      ) : !rows.length ? (
        <p className="muted">No scores for this view yet.</p>
      ) : (
        <div className="stack" style={{ gap: ".5rem" }}>
          {rows.map((row, i) => (
            <div key={row.memberId} className="row between">
              <div>
                <strong>{i + 1}. {row.displayName}</strong>
                <div className="muted" style={{ fontSize: ".85rem" }}>{row.entries} {row.entries === 1 ? "entry" : "entries"}</div>
              </div>
              <div style={{ fontWeight: 700 }}>{Number(row.score.toFixed(2))}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
