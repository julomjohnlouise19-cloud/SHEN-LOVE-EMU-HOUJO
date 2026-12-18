// The launcher never applies SQL, creates accounts or invites users.
import { build, preview } from "vite";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import {
  base,
  promptForProject,
  templateHost,
  templateKey,
} from "./messages-config";
import { messagesSetup } from "./messages-setup";

const portable = process.argv.includes("--pack");
const config = portable
  ? { url: "https://" + templateHost, publishableKey: templateKey }
  : await promptForProject();
Object.assign(process.env, {
  VITE_BASE_PATH: base,
  VITE_BACKEND_MODE: "supabase",
  VITE_MESSAGES_PREVIEW: "false",
  VITE_MESSAGES_STAGING: "true",
  VITE_SUPABASE_URL: config.url,
  VITE_SUPABASE_PUBLISHABLE_KEY: config.publishableKey,
});
const outDir = portable ? "dist-rehearsal/portable" : "dist-rehearsal/messages";
await build({ build: { outDir } });
if (portable) {
  // Bundle only the preview assets, code and the opt-in test SQL. Never embed a user's project.
  const entries = readdirSync(outDir, { recursive: true, withFileTypes: true })
    .filter((file) => file.isFile())
    .map((file) => {
      const name = join(file.parentPath, file.name);
      return [
        name.slice(outDir.length + 1).replaceAll("\\", "/"),
        readFileSync(name).toString("base64"),
      ];
    });
  const files = gzipSync(JSON.stringify(entries)).toString("base64");
  const launcher = await build({
    configFile: false,
    publicDir: false,
    build: {
      ssr: "scripts/portable-messages.ts",
      target: "node24",
      write: false,
    },
  });
  if (
    Array.isArray(launcher) ||
    !("output" in launcher) ||
    launcher.output.length !== 1 ||
    launcher.output[0].type !== "chunk"
  )
    throw Error("Expected one local launcher.");
  const name = "dist-rehearsal/Cozy-Messages.mjs";
  writeFileSync(
    name,
    [
      "// The Cozy Science Lab • local test build. Node.js 24. Use --sql to print the installer.",
      launcher.output[0].code,
      "function testSQL(){return " + JSON.stringify(messagesSetup()) + "}",
      "function previewAssets(){return " + JSON.stringify(files) + "}",
    ].join("\n"),
  );
  console.log("Run node " + name);
} else {
  const server = await preview({
    build: { outDir },
    preview: { host: "127.0.0.1", port: 4189, strictPort: true },
  });
  server.printUrls();
  console.log(
    "Open the Local URL in separate browser profiles. Ctrl+C stops the test.",
  );
}
