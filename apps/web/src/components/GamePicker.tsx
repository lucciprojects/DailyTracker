// Owner UI for enabling games (card selection).

import type { GameInfo } from "@dailytracker/shared";

type Props = {
  catalog: GameInfo[];
  enabled: Set<string>;
  onToggle: (slug: string) => void;
};

export function GamePicker({ catalog, enabled, onToggle }: Props) {
  return (
    <div className="stack">
      <div className="muted">Tap games to enable or disable them for this group.</div>
      <div className="game-cards">
        {catalog.map((game) => (
          <button
            key={game.slug}
            type="button"
            className={`game-card ${enabled.has(game.slug) ? "active" : ""}`}
            onClick={() => onToggle(game.slug)}
          >
            <div className="game-name">{game.name}</div>
            <div className="game-sub">{game.scoreLabel}</div>
            <div className="muted" style={{ marginTop: ".5rem", fontSize: ".85rem" }}>
              {enabled.has(game.slug) ? "Enabled" : "Off"}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
