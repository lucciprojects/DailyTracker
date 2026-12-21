// Vite config: React plugin. GitHub Pages serves the app under /DailyTracker/.

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  // GitHub Pages serves this repo at /DailyTracker/
  base: command === "build" ? "/DailyTracker/" : "/",
  plugins: [react()],
}));
