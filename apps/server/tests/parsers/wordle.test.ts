// Wordle detection and parsing tests.

import { describe, expect, it } from "vitest";
import { identify, parse } from "../../src/modules/games/parsers/wordle.js";

const paste = "Wordle 1,234 4/6\n\n🟩⬛🟨🟩⬛\n🟩🟩⬛⬛⬛";

describe("wordle parser", () => {
  it("detects its header", () => {
    expect(identify(paste)).toBe(1);
    expect(identify("hello")).toBe(0);
  });

  it("extracts guesses", () => {
    expect(parse(paste).scoreValue).toBe(4);
  });

  it("treats X as 7", () => {
    expect(parse("Wordle 1,234 X/6").scoreValue).toBe(7);
  });

  it("rejects other pastes", () => {
    expect(() => parse("Connections\nPuzzle #1")).toThrow();
  });
});
