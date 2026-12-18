// Loopback QA server. No production accounts, school data, remote calls or shared secrets.
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath, URL } from "node:url";
import process from "node:process";
import { Buffer } from "node:buffer";

const base = "/SHEN-LOVE-EMU-HOUJO/";
const people = { mika: "Mika Reyes", lea: "Lea Santos", noel: "Noel Diaz" };
const names = [
  "Paolo Reyes",
  "Dani Cruz",
  "Ari Garcia",
  "Sam Flores",
  "Ria Tan",
  "Gio Ramos",
  "Leo Uy",
  "Iya Ramos",
  "Ben Lim",
  "Nina Sy",
  "Ana Flores",
  "Kit Pascual",
  "Eli Garcia",
  "Mai Dizon",
  "Max Cruz",
  "Isa Ramos",
];
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
};

export function startPreview(directory, database, port = 0) {
  const root = resolve(directory);
  const db = new DatabaseSync(database);
  db.exec(`
 CREATE TABLE IF NOT EXISTS peers (a TEXT, b TEXT, blocked TEXT, PRIMARY KEY(a,b));
 CREATE TABLE IF NOT EXISTS letters (id INTEGER PRIMARY KEY, sender TEXT, recipient TEXT, request TEXT, text TEXT, sent INTEGER, UNIQUE(sender,request));
 CREATE TABLE IF NOT EXISTS prefs (actor TEXT, peer TEXT, seen INTEGER DEFAULT 0, muted INTEGER DEFAULT 0, PRIMARY KEY(actor,peer));
 CREATE TABLE IF NOT EXISTS flags (actor TEXT, message INTEGER, PRIMARY KEY(actor,message));
 INSERT OR IGNORE INTO peers VALUES ('lea','mika',NULL);`);
  const add = db.prepare("INSERT OR IGNORE INTO peers VALUES (?, ?,NULL)");
  names.forEach((name, i) => {
    const id = "friend" + i;
    people[id] = name;
    add.run(id, "mika");
  });
  const pair = (a, b) => [a, b].sort();
  const accepted = (a, b) =>
    db
      .prepare("SELECT 1 FROM peers WHERE a=? AND b=? AND blocked IS NULL")
      .get(...pair(a, b));
  const clause = "((sender=? AND recipient=?) OR (sender=? AND recipient=?))";
  const columns = "id,sender,request,text,sent";
  function api(actor, p) {
    const { action, peer } = p;
    if (action === "inbox") {
      const friends = Object.entries(people)
        .filter(([key]) => accepted(actor, key))
        .map(([key, name]) => {
          const last = db
            .prepare(
              "SELECT id,sender,text,sent FROM letters WHERE " +
                clause +
                " ORDER BY id DESC LIMIT 1",
            )
            .get(actor, key, key, actor);
          const pref = db
            .prepare("SELECT * FROM prefs WHERE actor=? AND peer=?")
            .get(actor, key);
          const { count } = db
            .prepare(
              "SELECT COUNT(*) AS count FROM letters WHERE recipient=? AND sender=? AND id>?",
            )
            .get(actor, key, pref?.seen ?? 0);
          return {
            key,
            name,
            last,
            unread: count,
            muted: !!pref?.muted,
            avatar: Math.max(0, Object.keys(people).indexOf(key) - 1) % 8,
          };
        })
        .sort((a, b) => (b.last?.id ?? 0) - (a.last?.id ?? 0));
      return { actor, name: people[actor], friends };
    }
    if (p.actor !== actor || typeof peer !== "string" || !accepted(actor, peer))
      return { denied: true };
    const args = [actor, peer, peer, actor];
    const cursor =
      Number.isSafeInteger(p.cursor) && p.cursor > 0 ? p.cursor : 0;
    switch (action) {
      case "since": {
        const rows = db
          .prepare(
            "SELECT " +
              columns +
              " FROM letters WHERE " +
              clause +
              " AND id>? ORDER BY id ASC LIMIT 26",
          )
          .all(...args, cursor);
        return { rows: rows.slice(0, 25), more: rows.length > 25 };
      }
      case "history": {
        const rows = db
          .prepare(
            "SELECT " +
              columns +
              " FROM letters WHERE " +
              clause +
              " AND id<? ORDER BY id DESC LIMIT 26",
          )
          .all(...args, cursor || Number.MAX_SAFE_INTEGER);
        return { rows: rows.slice(0, 25).reverse(), more: rows.length > 25 };
      }
      case "send": {
        if (
          typeof p.request !== "string" ||
          !/^[0-9a-f-]{36}$/i.test(p.request)
        )
          return { invalid: true };
        // A null text encodes the sole approved static Cells reference.
        if (
          p.text !== null &&
          (typeof p.text !== "string" || !p.text.trim() || p.text.length > 1200)
        )
          return { invalid: true };
        if (
          Object.keys(p).some(
            (key) =>
              !["actor", "action", "peer", "request", "text"].includes(key),
          )
        )
          return { invalid: true };
        db.prepare(
          "INSERT OR IGNORE INTO letters(sender,recipient,request,text,sent) VALUES (?,?,?,?,?)",
        ).run(actor, peer, p.request, p.text, Date.now());
        const row = db
          .prepare(
            "SELECT " +
              columns +
              " FROM letters WHERE sender=? AND recipient=? AND request=?",
          )
          .get(actor, peer, p.request);
        return row && row.text === p.text ? { row } : { invalid: true };
      }
      case "seen":
        if (
          !db
            .prepare("SELECT id FROM letters WHERE " + clause + " AND id=?")
            .get(...args, cursor)
        )
          return { denied: true };
        db.prepare(
          "INSERT INTO prefs(actor,peer,seen) VALUES (?,?,?) ON CONFLICT DO UPDATE SET seen=max(seen,excluded.seen)",
        ).run(actor, peer, cursor);
        break;
      case "mute":
        db.prepare(
          "INSERT INTO prefs(actor,peer,muted) VALUES (?,?,?) ON CONFLICT DO UPDATE SET muted=excluded.muted",
        ).run(actor, peer, Number(p.enabled === true));
        break;
      case "report":
        if (
          !db
            .prepare(
              "SELECT 1 FROM letters WHERE sender=? AND recipient=? AND id=?",
            )
            .get(peer, actor, cursor)
        )
          return { denied: true };
        db.prepare("INSERT OR IGNORE INTO flags VALUES (?,?)").run(
          actor,
          cursor,
        );
        break;
      case "block":
        db.prepare("UPDATE peers SET blocked=? WHERE a=? AND b=?").run(
          actor,
          ...pair(actor, peer),
        );
        break;
      default:
        return { invalid: true };
    }
    return { ok: true };
  }
  const tickets = new Map(),
    sessions = new Map();
  const server = createServer(async (req, res) => {
    const host = "127.0.0.1:" + server.address().port;
    const end = (code, data = "") => {
      res.writeHead(code);
      res.end(data);
    };
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    if (req.headers.host !== host) return end(403);
    try {
      const path = new URL(req.url, "http://" + host).pathname;
      if (req.method === "POST" && path === base + "letters") {
        if (
          req.headers.origin !== "http://" + host ||
          req.headers["content-type"] !== "application/json"
        )
          return end(403);
        const actor = sessions.get(
          req.headers.cookie?.match(/(?:^|; )labQA=([0-9a-f-]+)/)?.[1],
        );
        if (!actor) return end(403);
        const chunks = [];
        let bytes = 0;
        for await (const chunk of req) {
          bytes += chunk.length;
          if (bytes > 10000) return end(413);
          chunks.push(chunk);
        }
        const data = api(actor, JSON.parse(Buffer.concat(chunks).toString()));
        res.setHeader("Content-Type", "application/json");
        return end(
          data.denied ? 403 : data.invalid ? 400 : 200,
          JSON.stringify(data),
        );
      }
      if (req.method !== "GET") return end(405);
      const actor = tickets.get(path);
      if (actor || path === "/") {
        if (actor) {
          const session = randomUUID();
          sessions.set(session, actor);
          res.setHeader(
            "Set-Cookie",
            "labQA=" +
              session +
              "; Path=" +
              base +
              "; SameSite=Strict; HttpOnly",
          );
        }
        res.setHeader("Location", base + (actor ? "#/messages" : ""));
        return end(302);
      }
      if (!path.startsWith(base)) return end(404);
      const file = resolve(
        root,
        decodeURIComponent(path.slice(base.length)) || "index.html",
      );
      const type = types[extname(file)];
      if (!file.startsWith(root + sep) || !type) return end(404);
      const data = await readFile(file);
      res.setHeader("Content-Type", type);
      return end(200, data);
    } catch {
      return end(400);
    }
  });
  server.on("close", () => db.close());
  return new Promise((accept, reject) => {
    server.on("error", reject);
    server.listen(port, "127.0.0.1", () => {
      const url = "http://127.0.0.1:" + server.address().port;
      const links = {};
      for (const key of ["mika", "lea", "noel"]) {
        const ticket = "/preview/" + randomUUID();
        tickets.set(ticket, key);
        links[key] = url + ticket;
      }
      accept({ server, links, url: url + base });
    });
  });
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const { url, links } = await startPreview(
    process.argv[2] || "dist",
    process.argv[3] || "messages.sqlite.local",
    Number(process.env.PORT || 4932),
  );
  process.stdout.write(
    "Local science lab    " +
      url +
      "\nFictional Messages only. Open one link per browser profile and choose Explore as guest.\nMika   " +
      links.mika +
      "\nLea    " +
      links.lea +
      "\nNoel (unrelated)   " +
      links.noel +
      "\n",
  );
}
