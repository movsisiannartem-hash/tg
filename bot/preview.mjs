import { gzipSync } from "node:zlib";
import { URL, URLSearchParams } from "node:url";
import { Buffer } from "node:buffer";
// Temporary Stage 03.1 gate. Only the compiled demo is exposed, never the dev server.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

export function verify(data, token, owner, now = Date.now()) {
  if (!owner || data.length > 8192) return;
  const params = new URLSearchParams(data);
  const hash = params.get("hash");
  if (
    !hash ||
    !/^[0-9a-f]{64}$/.test(hash) ||
    new Set(params.keys()).size !== params.size
  )
    return;
  params.delete("hash");
  params.sort();
  const input = [...params].map(([key, value]) => key + "=" + value).join("\n");
  const key = createHmac("sha256", "WebAppData").update(token).digest();
  const expected = createHmac("sha256", key).update(input).digest();
  if (!timingSafeEqual(expected, Buffer.from(hash, "hex"))) return;
  const age = Math.floor(now / 1000) - Number(params.get("auth_date"));
  if (!Number.isSafeInteger(age) || age < -30 || age > 300) return;
  try {
    if (JSON.parse(params.get("user"))?.id === owner) return hash;
  } catch {
    return;
  }
}

const inline = async (path) =>
  (await readFile(new URL(path, import.meta.url))).toString("base64");
const gate = (
  await readFile(new URL("./launch.html", import.meta.url), "utf8")
).replace("SEED_FRAME", await inline("../public/organic-seed.webp"));
const intro = await readFile(
  new URL("../public/organic-intro.mp4", import.meta.url),
);
const font = await readFile(
  new URL(
    "../node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2",
    import.meta.url,
  ),
);
const types = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
};
const assets = new Set(
  [
    "finder",
    "gem",
    "links",
    "werb0-organic-bud",
    "werb0-organic-growth",
    "werb0-organic",
  ].map((name) => "/" + name + ".webp"),
);
export function preview({ token, owner, origin }) {
  const used = new Map(),
    sessions = new Map();
  return async function handle(req, res) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    const reply = (status, body = "", type = "text/plain") => {
      if (status === 200 && /^(text|application)\//.test(type)) {
        res.setHeader("Vary", "Accept-Encoding");
        if (/\bgzip\b/.test(req.headers["accept-encoding"] ?? "")) {
          body = gzipSync(body);
          res.setHeader("Content-Encoding", "gzip");
        }
      }
      if (status === 200 && type !== "text/html; charset=utf-8")
        res.setHeader("Cache-Control", "private, max-age=3600");
      res.writeHead(status, { "Content-Type": type });
      res.end(body);
    };
    const app = async () => {
      const html = await readFile(".next/server/app/index.html", "utf8");
      return reply(200, html, "text/html; charset=utf-8");
    };
    try {
      const path = req.url.split("?")[0];
      const now = Date.now();
      for (const map of [sessions, used])
        for (const [k, v] of map) if ((v.expires ?? v) <= now) map.delete(k);
      const cookie = req.headers.cookie?.match(
        /(?:^|; *)__Host-werbPreview=([a-f0-9]{64})(?:;|$)/,
      )?.[1];
      if (req.method === "POST" && path === "/entry") {
        if (!origin() || req.headers.origin !== origin()) return reply(403);
        let data = "";
        for await (const part of req) {
          data += part;
          if (data.length > 8192) return reply(413);
        }
        const hash = verify(data, token, owner(), now);
        if (!hash) return reply(403);
        const success = () =>
          req.headers.accept === "text/html" ? app() : reply(204);
        if (used.has(hash))
          return sessions.has(cookie) && used.get(hash).session === cookie
            ? await success()
            : reply(403);
        const id = randomBytes(32).toString("hex");
        used.set(hash, { session: id, expires: now + 360000 });
        sessions.set(id, now + 3600000);
        res.setHeader(
          "Set-Cookie",
          "__Host-werbPreview=" +
            id +
            "; Path=/; Max-Age=3600; HttpOnly; Secure; SameSite=Lax",
        );
        return await success();
      }
      if (req.method !== "GET") return reply(405);
      if (path === "/" && req.url !== "/?preview=1") {
        res.setHeader("Cache-Control", "private, max-age=300");
        return reply(200, gate, "text/html; charset=utf-8");
      }
      if (path === "/organic-intro.mp4") return reply(200, intro, "video/mp4");
      if (path === "/onest-latin.woff2") return reply(200, font, "font/woff2");
      if (!sessions.has(cookie))
        return reply(
          403,
          "Открой приложение заново через Telegram.",
          "text/plain; charset=utf-8",
        );
      if (path === "/") {
        return await app();
      }
      if (assets.has(path))
        return reply(200, await readFile("public" + path), "image/webp");
      if (
        /^\/_next\/static\/(chunks|media)\/[a-zA-Z0-9_.~-]+\.(js|css|woff2)$/.test(
          path,
        )
      )
        return reply(
          200,
          await readFile(".next" + path.slice(6)),
          types[extname(path)],
        );
      return reply(404);
    } catch {
      return reply(404);
    }
  };
}
