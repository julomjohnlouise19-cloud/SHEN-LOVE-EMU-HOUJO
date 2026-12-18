// Built into one file with the browser assets. No package installation or disk writes.
import { createServer } from "node:http";
import { extname } from "node:path";
import { gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import {
  base,
  promptForProject,
  templateHost,
  templateKey,
} from "./messages-config";

declare function previewAssets(): string;
declare function testSQL(): string;

const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css",
  ".pdf": "application/pdf",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
};
async function serve() {
  const config = await promptForProject();
  const host = new URL(config.url).hostname;
  const revision = createHash("sha256")
    .update(host)
    .update(config.publishableKey)
    .digest("hex")
    .slice(0, 12);
  const files = new Map<string, Buffer>();
  const entries: [string, string][] = JSON.parse(
    gunzipSync(Buffer.from(previewAssets(), "base64")).toString(),
  );
  for (const [name, encoded] of entries) {
    let bytes = Buffer.from(encoded, "base64");
    if (name.endsWith(".js") || name === "index.html") {
      let text = bytes
        .toString()
        .replaceAll(templateHost, host)
        .replaceAll(templateKey, config.publishableKey);
      if (name === "sw.js")
        text = text.replace(
          "const CACHE = 'cozy-science-",
          "const CACHE = 'cozy-science-" + revision + "-",
        );
      bytes = Buffer.from(text);
    }
    files.set(base + name, bytes);
  }
  if (!files.has(base + "index.html"))
    throw Error("The local preview is incomplete.");
  const server = createServer((req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    if (
      req.headers.host !== "127.0.0.1:4189" ||
      !["GET", "HEAD"].includes(req.method ?? "")
    ) {
      res.writeHead(403).end();
      return;
    }
    const path = req.url?.split("?")[0] ?? "";
    if (path === "/") {
      res.writeHead(302, { location: base }).end();
      return;
    }
    const file = path === base ? base + "index.html" : path;
    const data = files.get(file);
    if (!data) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      "Content-Type": mime[extname(file)] ?? "application/octet-stream",
    });
    res.end(req.method === "HEAD" ? undefined : data);
  });
  server.on("error", () => {
    console.error(
      "Cannot open the preview. Close any previous preview on port 4189.",
    );
    process.exitCode = 1;
  });
  server.listen(4189, "127.0.0.1", () => {
    console.log(
      "Open http://127.0.0.1:4189" +
        base +
        " in separate browser profiles. Press Ctrl+C to stop.",
    );
  });
}
if (process.argv.includes("--sql")) process.stdout.write(testSQL());
else
  await serve().catch((err: unknown) => {
    console.error(
      err instanceof Error ? err.message : "Unable to start the preview.",
    );
    process.exitCode = 1;
  });
