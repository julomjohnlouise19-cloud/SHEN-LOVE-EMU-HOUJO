import { defineConfig } from "@playwright/test";
import cloud from "./playwright.cloud.config";

const base = "/SHEN-LOVE-EMU-HOUJO/";
const url = "http://127.0.0.1:4189" + base;
const classroom = process.env.CSL_CLASSROOM === "true";
const site = classroom || process.env.CSL_SITE === "true";
const server = cloud.webServer!;
if (Array.isArray(server)) throw new Error("Expected one isolated test server");
export default defineConfig({
  ...cloud,
  testMatch: classroom
    ? ["**/messages-classroom.ts", "**/messages-staging.ts"]
    : "**/messages-staging.ts",
  outputDir: classroom
    ? "test-results/messages-classroom"
    : site
      ? "test-results/messages-site"
      : "test-results/messages",
  use: { ...cloud.use, baseURL: url },
  webServer: {
    ...server,
    url,
    command: site
      ? "vite build --outDir dist-rehearsal/site && vite preview --outDir dist-rehearsal/site --host 127.0.0.1 --port 4189 --strictPort"
      : process.env.CSL_PORTABLE === "true"
        ? "node dist-rehearsal/Cozy-Messages.mjs"
        : "npm run preview:messages",
    env: site
      ? {
          ...server.env,
          VITE_CLASSROOM_MESSAGES: classroom ? "classroom" : "",
          VITE_LEGACY_MESSAGE_TEST: classroom ? "true" : "false",
          VITE_MESSAGES_STAGING: "false",
          VITE_MESSAGES_PREVIEW: "false",
        }
      : {
          CSL_TEST_URL: server.env!.VITE_SUPABASE_URL,
          CSL_TEST_PUBLISHABLE_KEY: server.env!.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
  },
});
