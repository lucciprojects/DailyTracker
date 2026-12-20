// Connections detection and parsing tests.

import { describe, expect, it } from "vitest";
import { identify, parse } from "../../src/modules/games/parsers/connections.js";

const paste = "Connections\nPuzzle #123\n🟨🟨🟨🟨\n🟩🟩🟩🟩\n🟦🟦🟦🟦\n🟪🟪🟪🟪";

describe("connections parser", () => {
  it("detects its header", () => {
    expect(identify(paste)).toBe(1);
    expect(identify("Wordle 1 3/6")).toBe(0);
  });

  it("counts solved rows", () => {
    expect(parse(paste).scoreValue).toBe(4);
  });

  it("rejects a paste with no rows", () => {
    expect(() => parse("Connections\nPuzzle #123")).toThrow();
  });
});
