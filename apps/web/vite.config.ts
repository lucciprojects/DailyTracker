// Vite config: React plugin and dev proxy for /api to the Express server.

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  // GitHub Pages serves this repo at /DailyTracker/
  base: command === "build" ? "/DailyTracker/" : "/",
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
}));
