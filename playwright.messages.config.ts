import { defineConfig } from "@playwright/test";
import cloud from "./playwright.cloud.config";

const base = "/SHEN-LOVE-EMU-HOUJO/";
const url = "http://127.0.0.1:4189" + base;
const server = cloud.webServer!;
if (Array.isArray(server)) throw new Error("Expected one isolated test server");
export default defineConfig({
  ...cloud,
  testMatch: "**/messages-staging.ts",
  outputDir: "test-results/messages",
  use: { ...cloud.use, baseURL: url },
  webServer: {
    ...server,
    url,
    command:
      process.env.CSL_PORTABLE === "true"
        ? "node dist-rehearsal/Cozy-Messages.mjs"
        : "npm run preview:messages",
    env: {
      CSL_TEST_URL: server.env!.VITE_SUPABASE_URL,
      CSL_TEST_PUBLISHABLE_KEY: server.env!.VITE_SUPABASE_PUBLISHABLE_KEY,
    },
  },
});
