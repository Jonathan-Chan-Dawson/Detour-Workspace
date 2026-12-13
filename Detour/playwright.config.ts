import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4191",
    channel: process.platform === "win32" ? "chrome" : undefined,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  },
  globalSetup: "./tests/server.cjs",
});
