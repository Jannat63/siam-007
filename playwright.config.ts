import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests run against the real production build: PostgreSQL, the API and the
 * standalone Next.js server. Prepare first (CI does all of this):
 *   API_URL=http://127.0.0.1:4100 npm run build   (the API address is baked into the build;
 *                                         add NEXT_PUBLIC_GA_ID=G-E2ETEST01 to also test the cookie banner)
 *   npm run db:deploy && npm run db:seed (with the E2E_* values below)
 *   npx playwright test
 */
const API_PORT = 4100;
const WEB_PORT = 3100;
const ORIGIN = `http://127.0.0.1:${WEB_PORT}`;

const DATABASE_URL = process.env.E2E_DATABASE_URL ?? "postgresql://siam:siam@127.0.0.1:5432/siamsamin_e2e";
const REVALIDATE_SECRET = "e2e-revalidate-secret-1234567890";

export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  expect: { timeout: 10_000 },
  // Tests share one database and edit shared settings, so they run one at a time
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: ORIGIN,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    ...devices["Desktop Chrome"],
    // Locally, point at an installed Chromium with PW_CHROME_PATH. CI installs Playwright's own.
    launchOptions: process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : {},
  },
  webServer: [
    {
      command: "node dist/server.js",
      cwd: "apps/api",
      url: `http://127.0.0.1:${API_PORT}/api/ready`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      env: {
        NODE_ENV: "development", // plain http in tests, so the cookie cannot be "secure"
        PORT: String(API_PORT),
        DATABASE_URL,
        JWT_SECRET: "e2e-jwt-secret-e2e-jwt-secret-1234",
        WEB_ORIGIN: ORIGIN,
        WEB_INTERNAL_URL: ORIGIN,
        REVALIDATE_SECRET,
        UPLOAD_DIR: "uploads-e2e",
        // The suite signs in far more often than a person would; production keeps the default of 10
        LOGIN_ATTEMPTS_PER_15_MIN: "1000",
        LOG_LEVEL: "warn",
        SMTP_HOST: "",
      },
    },
    {
      command: "node scripts/start-standalone.mjs",
      cwd: "apps/web",
      url: `${ORIGIN}/robots.txt`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      env: {
        NODE_ENV: "production",
        PORT: String(WEB_PORT),
        HOSTNAME: "127.0.0.1",
        API_URL: `http://127.0.0.1:${API_PORT}`,
        REVALIDATE_SECRET,
      },
    },
  ],
});
