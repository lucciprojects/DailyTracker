// Group submissions grouped by day, newest day first.

import type { GameInfo, GroupMember, ScoreEntry } from "@dailytracker/shared";
import { ScoreCard } from "./ScoreCard";

type Props = {
  scores: ScoreEntry[];
  members: GroupMember[];
  games: GameInfo[];
  game?: string;
};

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const labelDay = (date: string) => (date === todayStr() ? "Today" : date);

export function DayTimeline({ scores, members, games, game }: Props) {
  const filtered = game ? scores.filter((s) => s.gameSlug === game) : scores;
  if (!filtered.length) return <p className="muted">No scores yet.</p>;

  const days = new Map<string, ScoreEntry[]>();
  for (const score of filtered) {
    days.set(score.playDate, [...(days.get(score.playDate) ?? []), score]);
  }

  return (
    <section className="stack">
      <h2 className="section-title">Scores</h2>
      {[...days].map(([date, entries]) => (
        <div key={date}>
          <h3 style={{ marginBottom: ".25rem" }}>{labelDay(date)}</h3>
          {entries.map((score) => (
            <ScoreCard
              key={score.id}
              score={score}
              memberName={
                members.find((member) => member.memberId === score.memberId)
                  ?.displayName ?? "Member"
              }
              gameName={
                games.find((g) => g.slug === score.gameSlug)?.name ?? score.gameSlug
              }
            />
          ))}
        </div>
      ))}
    </section>
  );
}
