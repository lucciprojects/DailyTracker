// One score with its parsed detail and the exact paste.

import type { ScoreEntry } from "@dailytracker/shared";

type Props = {
  score: ScoreEntry;
  memberName: string;
  gameName: string;
};

export function ScoreCard({ score, memberName, gameName }: Props) {
  return (
    <article className="score-card">
      <p>
        <strong>{memberName}</strong> — {gameName}: <strong>{score.scoreValue}</strong>
      </p>
      <pre>{score.rawPaste}</pre>
    </article>
  );
}
