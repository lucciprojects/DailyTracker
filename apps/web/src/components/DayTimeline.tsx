// Group submissions grouped by day, newest day first.

import type { GameInfo, GroupMember, ScoreEntry } from "@dailytracker/shared";
import { ScoreCard } from "./ScoreCard";

type Props = {
  scores: ScoreEntry[];
  members: GroupMember[];
  games: GameInfo[];
};

export function DayTimeline({ scores, members, games }: Props) {
  if (!scores.length) return <p>No scores yet.</p>;

  const days = new Map<string, ScoreEntry[]>();
  for (const score of scores) {
    days.set(score.playDate, [...(days.get(score.playDate) ?? []), score]);
  }

  return (
    <section>
      <h2>Timeline</h2>
      {[...days].map(([date, entries]) => (
        <div key={date}>
          <h3>{date}</h3>
          {entries.map((score) => (
            <ScoreCard
              key={score.id}
              score={score}
              memberName={
                members.find((member) => member.memberId === score.memberId)
                  ?.displayName ?? "Member"
              }
              gameName={
                games.find((game) => game.slug === score.gameSlug)?.name ??
                score.gameSlug
              }
            />
          ))}
        </div>
      ))}
    </section>
  );
}
