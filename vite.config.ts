import { sampleIds } from "./src/core/sample-cards";
import cells from "./src/data/questions/life/cells.json" with { type: "json" };
import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import { inboxBuild, readCloudConfig } from "./src/core/cloud-config";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { branches } from "./src/data/catalog";
import { HANDBOOK_EDITION } from "./src/data/handbook-edition";
import { researchers } from "./src/data/researchers";
import { profileBorders } from "./src/data/profile-borders";
const base = process.env.VITE_BASE_PATH || "/";
if (!base.startsWith("/") || !base.endsWith("/"))
  throw new Error("VITE_BASE_PATH must start and end with /.");
export default defineConfig(({ mode }) => {
  const config = readCloudConfig({
    ...loadEnv(mode, process.cwd(), "VITE_"),
    ...process.env,
  });
  const inbox = inboxBuild(config, process.env.VITE_CLASSROOM_MESSAGES);
  return {
    base,
    // The isolated launcher's Auth storage stays separate. A connected build
    // always uses the server for messages and can never use the local simulator.
    define: {
      __CELLS_SAMPLE__: JSON.stringify(
        cells.filter((q) => sampleIds("life.cells").includes(q.id)),
      ),
      "import.meta.env.VITE_CLASSROOM_INBOX": JSON.stringify(inbox),
      "import.meta.env.VITE_MESSAGES_STAGING": JSON.stringify(
        inbox === "test" && process.env.VITE_MESSAGES_STAGING === "true"
          ? "true"
          : "false",
      ),
      "import.meta.env.VITE_MESSAGES_PREVIEW": JSON.stringify(
        !config.enabled && process.env.VITE_MESSAGES_PREVIEW === "true"
          ? "true"
          : "false",
      ),
    },
    plugins: [
      {
        name: "cozy-cloud-csp",
        transformIndexHtml(html) {
          return config.enabled
            ? html
                .replace(
                  "connect-src 'self';",
                  `connect-src 'self' ${config.url} ${config.url.replace("https:", "wss:")};`,
                )
                .replace(
                  "img-src 'self' data: https://i.ytimg.com;",
                  `img-src 'self' data: https://i.ytimg.com ${config.url};`,
                )
            : html;
        },
      },
      {
        name: "cozy-offline-manifest",
        apply: "build",
        async writeBundle(options, bundle) {
          const assets = Object.keys(bundle)
            .filter((name) => /\.(js|css)$/.test(name))
            .map((name) => `${base}${name}`);
          const paths = [
            base,
            `${base}cozy-logo.webp`,
            `${base}cozy-mark.webp`,
            `${base}illustrations/red-panda-print.webp`,
            `${base}illustrations/subject-prints.webp`,
            `${base}illustrations/credits.txt`,
            `${base}illustrations/squoosh-license.txt`,
            `${base}badge-buddies/science-buddies.webp`,
            `${base}badge-buddies/cozy-crew.webp`,
            `${base}diary-buddies/science-diary.webp`,
            `${base}fonts/fonts.css`,
            `${base}fonts/fredoka.woff2`,
            `${base}fonts/fraunces.woff2`,
            `${base}illustrations/living-guide.webp`,
            `${base}illustrations/island-view.webp`,
            `${base}fonts/dm-sans.woff2`,
            `${base}researchers/moon-garden-frame.svg`,
            ...researchers.map(
              (person) => `${base}researchers/${person.id}.jpg`,
            ),
            ...profileBorders.map(
              (border) => `${base}profile-borders/${border.id}.jpg`,
            ),
            ...branches.map(
              (branch) =>
                `${base}study-guides/${branch.id}-study-handbook.pdf?v=${HANDBOOK_EDITION}`,
            ),
            ...assets,
          ];
          // Public art and fonts have stable filenames. A changed file must still
          // invalidate the old offline manifest even when no chunk was edited.
          const template = await readFile("public/sw.js", "utf8");
          const digest = createHash("sha256")
            .update(template)
            .update(paths.join("|"));
          for (const path of paths.slice(1, paths.length - assets.length)) {
            digest.update(
              await readFile(
                resolve("public", path.slice(base.length).split("?")[0]),
              ),
            );
          }
          const html = bundle["index.html"];
          if (html?.type === "asset") digest.update(html.source);
          const version = digest.digest("hex").slice(0, 12);
          await writeFile(
            resolve(options.dir ?? "dist", "sw.js"),
            template
              .replace("'cozy-science-v1'", `'cozy-science-${version}'`)
              .replace(
                "const PRECACHE = [];",
                `const PRECACHE = ${JSON.stringify(paths)};`,
              ),
          );
        },
      },
    ],
    test: {
      include: ["tests/**/*.test.ts"],
      coverage: { include: ["src/core/**"] },
    },
    server: { host: "0.0.0.0" },
  };
});
