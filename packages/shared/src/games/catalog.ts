// The built-in games. Adding a game = one parser file plus one entry here.

import type { GameInfo } from "../games.js";
import * as ball360 from "./parsers/ball360.js";
import * as catfish from "./parsers/catfish.js";
import * as connections from "./parsers/connections.js";
import * as daily360 from "./parsers/daily360.js";
import * as dailydozen from "./parsers/dailydozen.js";
import * as farflung from "./parsers/farflung.js";
import * as jetish from "./parsers/jetish.js";
import * as krillion from "./parsers/krillion.js";
import * as maptap from "./parsers/maptap.js";
import * as wordle from "./parsers/wordle.js";
import type { GameDefinition } from "./types.js";

export const games: GameDefinition[] = [
  { slug: "wordle", name: "Wordle", scoreLabel: "guesses", lowerIsBetter: true, playUrl: "https://www.nytimes.com/games/wordle/index.html", identify: wordle.identify, parse: wordle.parse },
  { slug: "connections", name: "Connections", scoreLabel: "rows solved", lowerIsBetter: false, playUrl: "https://www.nytimes.com/games/connections/", identify: connections.identify, parse: connections.parse },
  { slug: "maptap", name: "MapTap", scoreLabel: "points", lowerIsBetter: false, playUrl: "https://maptap.gg/", identify: maptap.identify, parse: maptap.parse },
  { slug: "krillion", name: "Krillion", scoreLabel: "score", lowerIsBetter: false, playUrl: "https://krillion.io/", identify: krillion.identify, parse: krillion.parse },
  { slug: "catfish", name: "Catfishing", scoreLabel: "guesses", lowerIsBetter: true, playUrl: "https://catfishing.net/", identify: catfish.identify, parse: catfish.parse },
  { slug: "jetish", name: "Jetish", scoreLabel: "meters", lowerIsBetter: false, playUrl: "https://jetish.com/", identify: jetish.identify, parse: jetish.parse },
  { slug: "ball360", name: "Ball 360", scoreLabel: "points", lowerIsBetter: false, playUrl: "https://ball360.app/", identify: ball360.identify, parse: ball360.parse },
  { slug: "farflung", name: "Farflung", scoreLabel: "km", lowerIsBetter: true, playUrl: "https://farflung.game/", identify: farflung.identify, parse: farflung.parse },
  { slug: "daily360", name: "Daily 360", scoreLabel: "points", lowerIsBetter: false, playUrl: "https://daily360.io/", identify: daily360.identify, parse: daily360.parse },
  { slug: "dailydozen", name: "Daily Dozen", scoreLabel: "points", lowerIsBetter: false, playUrl: "https://dailydozen.io/", identify: dailydozen.identify, parse: dailydozen.parse },
];

export const gameInfo: GameInfo[] = games.map(({ slug, name, scoreLabel, lowerIsBetter, playUrl }) => ({
  slug,
  name,
  scoreLabel,
  lowerIsBetter,
  playUrl,
}));

export const findGame = (slug: string): GameDefinition | undefined =>
  games.find((game) => game.slug === slug);
