// Owner UI for selecting enabled games from the built-in catalog.

import type { GameInfo } from "@dailytracker/shared";

type Props = {
  catalog: GameInfo[];
  enabled: Set<string>;
  onToggle: (slug: string) => void;
};

export function GamePicker({ catalog, enabled, onToggle }: Props) {
  return (
    <fieldset>
      <legend>Enabled games</legend>
      {catalog.map((game) => (
        <label key={game.slug} className="row">
          <input
            type="checkbox"
            checked={enabled.has(game.slug)}
            onChange={() => onToggle(game.slug)}
          />
          {game.name}
        </label>
      ))}
    </fieldset>
  );
}
