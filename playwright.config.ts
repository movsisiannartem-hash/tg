import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3100";
export default defineConfig({
  testDir: "tests/browser",
  use: { baseURL, channel: "chrome" },
  webServer: {
    command: "pnpm exec next start -H 127.0.0.1 -p 3100",
    url: baseURL,
    env: { SEED_DATABASE: "test" },
    reuseExistingServer: false,
  },
});
