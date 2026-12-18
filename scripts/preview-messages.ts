// This command only starts a local test build. It never applies SQL or invites users.
import { createInterface } from "node:readline/promises";
import { build, preview } from "vite";
import { readCloudConfig } from "../src/core/cloud-config";

const terminal = createInterface({
  input: process.stdin,
  output: process.stdout,
});
async function setting(value: string | undefined, question: string) {
  if (value) return value.trim();
  if (!process.stdin.isTTY)
    throw Error(
      "Run the preview in a terminal with your separate test project.",
    );
  return (await terminal.question(question)).trim();
}
try {
  console.log(
    "Messages test • Use an isolated Supabase project with fictional accounts only.",
  );
  const url = await setting(
    process.env.CSL_TEST_URL,
    "Test project URL (https://…supabase.co) → ",
  );
  if (new URL(url).hostname === "qevqgbuyboeudxlhfiik.supabase.co")
    throw Error("This is the classroom project. Use a separate test project.");
  const key = await setting(
    process.env.CSL_TEST_PUBLISHABLE_KEY,
    "Publishable key (sb_publishable_… only) → ",
  );
  const config = readCloudConfig({
    VITE_BACKEND_MODE: "supabase",
    VITE_SUPABASE_URL: url,
    VITE_SUPABASE_PUBLISHABLE_KEY: key,
  });
  Object.assign(process.env, {
    VITE_BASE_PATH: "/SHEN-LOVE-EMU-HOUJO/",
    VITE_BACKEND_MODE: "supabase",
    VITE_MESSAGES_PREVIEW: "false",
    VITE_MESSAGES_STAGING: "true",
    VITE_SUPABASE_URL: config.url,
    VITE_SUPABASE_PUBLISHABLE_KEY: config.publishableKey,
  });
} finally {
  terminal.close();
}
const options = { build: { outDir: "dist-rehearsal/messages" } };
await build(options);
const server = await preview({
  ...options,
  preview: { host: "127.0.0.1", port: 4189, strictPort: true },
});
server.printUrls();
console.log(
  "Open the Local URL in separate browser profiles. Ctrl+C stops the test.",
);
