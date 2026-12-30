import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/review",
  use: { channel: "chrome", reducedMotion: "reduce" },
  workers: 1,
  timeout: 18000,
  expect: { timeout: 2000 },
});
