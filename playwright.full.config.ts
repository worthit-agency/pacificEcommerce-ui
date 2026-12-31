import { defineConfig } from "@playwright/test";

const PORT = 5185;
const API_PORT = 8125;

/** Browser tests with the real backend, which uses a temporary database and temporary files. */
export default defineConfig({
  testDir: "./e2e/full",
  outputDir: "test-results/full",
  workers: 1,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "bash e2e/start-backend.sh",
      url: `http://127.0.0.1:${API_PORT}/api/v1/public/pages/about`,
      env: { API_PORT: String(API_PORT), FRONTEND_URL: `http://localhost:${PORT}` },
      stdout: "pipe",
      timeout: 60_000,
    },
    {
      command: `npx vite --port ${PORT} --strictPort`,
      url: `http://localhost:${PORT}`,
      env: { VITE_API_BASE_URL: `http://127.0.0.1:${API_PORT}/api/v1` },
    },
  ],
});
