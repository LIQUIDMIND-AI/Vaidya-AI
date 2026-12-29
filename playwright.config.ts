import { defineConfig } from "@playwright/test";

// Smoke test of the demo script. Run `npm run dev` first (or set BASE_URL).
export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  workers: 1,
  reporter: "list",
  use: { baseURL: process.env.BASE_URL ?? "http://localhost:3000", viewport: { width: 1440, height: 900 } },
});
