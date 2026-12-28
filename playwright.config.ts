import { defineConfig } from "@playwright/test"
import dotenv from "dotenv"

// Load .env.test in CI, otherwise .env.local
dotenv.config({ path: process.env.CI ? ".env.test" : ".env.local", quiet: true })

const baseURL = process.env.TEST_BASE_URL || "http://localhost:3000"
export default defineConfig({
  testDir: "./tests",
  // tests share the same database, so they can not be run in parallel
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? "html" : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev -- --port " + new URL(baseURL).port,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
})


