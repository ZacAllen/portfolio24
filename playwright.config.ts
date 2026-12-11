import { defineConfig, devices } from "@playwright/test";
import { APP_PORT, MOCK_EMAILJS_PORT, MOCK_EMAILJS_URL } from "./e2e/ports";

/*
 * Runs against the production server (`next start`), not `next dev`: the site
 * ships as static HTML, and dev mode differs in exactly the ways that matter
 * here (hydration timing, error overlays, no prerendering). So build first:
 *
 *   npm run build && npm run test:e2e
 *
 * Ports are deliberately not 1870 (`npm run dev` / `npm start`), so a server
 * you left running is never silently reused with the wrong environment.
 */
const baseURL = `http://127.0.0.1:${APP_PORT}`;
const CI = !!process.env.CI;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      command: "node e2e/mock-emailjs.mjs",
      url: `${MOCK_EMAILJS_URL}/__health`,
      env: { MOCK_EMAILJS_PORT: String(MOCK_EMAILJS_PORT) },
      reuseExistingServer: !CI,
    },
    {
      command: `npx next start -p ${APP_PORT} -H 127.0.0.1`,
      url: baseURL,
      reuseExistingServer: !CI,
      env: {
        EMAILJS_ENDPOINT: `${MOCK_EMAILJS_URL}/api/v1.0/email/send`,
        EMAILJS_SERVICE_ID: "test_service",
        EMAILJS_TEMPLATE_ID: "test_template",
        EMAILJS_PUBLIC_KEY: "test_public",
        EMAILJS_PRIVATE_KEY: "test_private",
      },
    },
  ],
});
