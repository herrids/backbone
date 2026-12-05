import { defineConfig, devices } from "@playwright/test";
const testDb = process.env.TEST_DATABASE_URL;
if (testDb && !new URL(testDb).pathname.endsWith("_test"))
  throw new Error("Use an isolated _test database.");
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
    {
      name: "mobile",
      use: {
        ...devices["iPhone 13"],
        defaultBrowserType: "chromium",
        channel: "chrome",
      },
    },
  ],
  webServer: {
    command:
      "npm run build && npm run start -- --hostname 127.0.0.1 --port 3100",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 120000,
    env: {
      APP_URL: "http://localhost:3100",
      DATABASE_URL: testDb || "",
      BETTER_AUTH_SECRET: "playwright-only-auth-secret-at-least-32-characters",
      ORDER_ACCESS_SECRET:
        "playwright-only-order-secret-at-least-32-characters",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
