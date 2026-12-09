import { defineConfig } from "@playwright/test";

/**
 * E2E needs a running API + database. Locally: start Postgres, run the API
 * (apps/api) with DATABASE_URL pointing at it, then `pnpm test:e2e`.
 * The webServer below starts the frontend itself.
 *
 *   E2E_DATABASE_URL     the database the API is using
 *   NEXT_PUBLIC_API_URL  where the API listens (default http://localhost:3001)
 */
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
const port = Number(process.env.E2E_PORT ?? 3100);

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  workers: 1, // every test reseeds the same database
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npx next start -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    env: {
      NEXT_PUBLIC_API_URL: apiUrl,
      NEXT_PUBLIC_APP_URL: `http://localhost:${port}`,
    },
    timeout: 60_000,
  },
});
