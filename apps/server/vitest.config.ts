// Vitest configuration for parser unit tests and API route tests.

import { defineConfig } from "vitest/config";

export default defineConfig({
  // Route test files are still placeholders; enable them when they are filled in.
  test: { include: ["tests/parsers/*.test.ts"] },
});
