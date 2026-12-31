import { defineConfig } from "@playwright/test";

const PORT = 5183;

/** Browser tests with simulated API responses. They need no backend. */
export default defineConfig({
  testDir: "./e2e/simulated",
  outputDir: "test-results/simulated",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    // The same build that reaches the server, in its own folder
    command: `npx vite build --outDir node_modules/.e2e --logLevel error && npx vite preview --outDir node_modules/.e2e --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    env: { VITE_API_BASE_URL: "/api/v1" },
    timeout: 120_000,
  },
});
