// Card selection UI for enabling/showing games.

import type { GameInfo } from "@dailytracker/shared";

type Props = {
  catalog: GameInfo[];
  enabled: Set<string>;
  onToggle: (slug: string) => void;
  hint?: string;
  enabledLabel?: string;
  disabledLabel?: string;
};

export function GamePicker({ catalog, enabled, onToggle, hint, enabledLabel = "Enabled", disabledLabel = "Off" }: Props) {
  return (
    <div className="stack">
      <div className="muted">{hint ?? "Tap games to enable or disable them for this group."}</div>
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
              {enabled.has(game.slug) ? enabledLabel : disabledLabel}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
