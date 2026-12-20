// The built-in games. Adding a game = one parser file plus one entry here.

import type { GameInfo } from "@dailytracker/shared";
import * as connections from "./parsers/connections.js";
import * as wordle from "./parsers/wordle.js";
import type { GameDefinition } from "./types.js";

export const games: GameDefinition[] = [
  {
    slug: "wordle",
    name: "Wordle",
    scoreLabel: "guesses",
    lowerIsBetter: true,
    identify: wordle.identify,
    parse: wordle.parse,
  },
  {
    slug: "connections",
    name: "Connections",
    scoreLabel: "rows solved",
    lowerIsBetter: false,
    identify: connections.identify,
    parse: connections.parse,
  },
];

export const gameInfo: GameInfo[] = games.map(({ slug, name, scoreLabel, lowerIsBetter }) => ({
  slug,
  name,
  scoreLabel,
  lowerIsBetter,
}));

export const findGame = (slug: string): GameDefinition | undefined =>
  games.find((game) => game.slug === slug);
