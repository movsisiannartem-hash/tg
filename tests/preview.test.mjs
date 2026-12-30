import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { createHmac } from "node:crypto";
import { URLSearchParams } from "node:url";
import { preview, verify } from "../bot/preview.mjs";
const token = "fixture",
  owner = 42,
  now = Date.now();
function sign(time = now) {
  const params = new URLSearchParams({
    auth_date: String(Math.floor(time / 1000)),
    user: JSON.stringify({ id: owner }),
  });
  const key = createHmac("sha256", "WebAppData").update(token).digest();
  params.set(
    "hash",
    createHmac("sha256", key)
      .update(
        "auth_date=" + params.get("auth_date") + "\nuser=" + params.get("user"),
      )
      .digest("hex"),
  );
  return params.toString();
}
test("Only recent signed launches for the paired account", () => {
  assert.ok(verify(sign(), token, owner, now));
  for (const invalid of [
    sign(now - 400000),
    sign(now + 60000),
    sign().replace("42", "43"),
    sign() + "&hash=bad",
    "",
  ])
    assert.equal(verify(invalid, token, owner, now), undefined);
  assert.equal(verify(sign(), token, 99, now), undefined);
});
test("Closed demo, replay protection, static files and denied internal routes", async (t) => {
  let origin;
  const server = createServer(
    preview({ token, owner: () => owner, origin: () => origin }),
  );
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  origin = "http://127.0.0.1:" + server.address().port;
  const call = (path, headers = {}, body) =>
    globalThis.fetch(origin + path, {
      method: body ? "POST" : "GET",
      headers,
      body,
    });
  assert.equal((await call("/?preview=1")).status, 403);
  assert.equal((await call("/entry", {}, sign())).status, 403);
  const accepted = await call("/entry", { origin }, sign());
  assert.equal(accepted.status, 204);
  const cookie = accepted.headers.get("set-cookie").split(";")[0];
  assert.equal((await call("/entry", { origin }, sign())).status, 403);
  const response = await call("/?preview=1", { cookie });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /werb0 lab/);
  for (const [, path] of html.matchAll(
    /(?:src|href)="(\/_next\/static\/[^"]+)"/g,
  ))
    assert.equal((await call(path, { cookie })).status, 200, path);
  for (const path of [
    "/api/health",
    "/brand-identity",
    "/.env",
    "/private",
    "/ui-components",
    "/navigation-glass",
    "/design-foundation",
  ])
    assert.equal((await call(path, { cookie })).status, 404);
});

test("Telegram opens interactive home without a second navigation and reuses assets", async (t) => {
  const { chromium } = await import("@playwright/test");
  let origin,
    requests = [];
  const server = createServer(
    preview({ token, owner: () => owner, origin: () => origin }),
  );
  server.on("request", (req) => requests.push(req.url));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  // Local fixture keeps the real browser cache enabled.
  await page.addInitScript((data) => {
    globalThis.Telegram = {
      WebApp: { initData: data, ready() {}, expand() {} },
    };
  }, sign());
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setBlockedURLs", {
    urls: ["https://telegram.org/*"],
  });
  for (let i = 0; i < 2; i++) {
    requests = [];
    await page.goto(origin + "/#tgWebAppVersion=8.0", { waitUntil: "commit" });
    await page.locator("nav").getByText("Профиль").click();
    await page.locator("h1").getByText("Профиль").waitFor();
    assert.deepEqual(errors, []);
    assert.ok(requests.includes("/entry"));
    assert.ok(!requests.includes("/?preview=1"));
    if (i)
      assert.ok(!requests.some((r) => r.endsWith(".js")), requests.join(","));
  }
});

test("Growth runs during signed entry without the SDK, with one handoff and a retry on failure", async (t) => {
  const { chromium } = await import("@playwright/test");
  let origin;
  const server = createServer(
    preview({ token, owner: () => owner, origin: () => origin }),
  );
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 375, height: 667 } });
  page.setDefaultTimeout(5000);
  await page.route("https://telegram.org/**", (r) => r.abort());
  await page.addInitScript(() => {
    globalThis.TelegramWebviewProxy = {
      postEvent(name) {
        globalThis.readyEvent = name;
      },
    };
  });
  const url = origin + "/#tgWebAppData=" + encodeURIComponent(sign());
  const gate = Promise.withResolvers();
  let attempts = 0;
  await page.route("**/entry", async (r) => {
    if (++attempts === 1) {
      await gate.promise;
      await r.abort();
    } else await r.continue();
  });
  const pending = page.waitForRequest("**/entry");
  await page.goto(url);
  await pending;
  const art = page.locator("#mark video");
  await art.waitFor();
  await page.waitForFunction(
    () => globalThis.document.querySelector("#mark video")?.currentTime > 0.1,
  );
  assert.equal(await art.evaluate((v) => v.videoWidth), 384);
  assert.equal(await art.evaluate((v) => v.duration), 1.4);

  assert.equal(
    await page.evaluate(() => globalThis.readyEvent),
    "web_app_ready",
  );
  assert.equal(await page.locator("nav").count(), 0);
  gate.resolve();
  await page.getByText("Повторить").click();
  await page.locator("#mark").click();
  await page.locator("nav").waitFor();
  assert.equal(attempts, 2);
  assert.equal(await page.getByLabel("Пропустить заставку").isVisible(), false);
});
