import console from "node:console";

import { Bot, InlineKeyboard } from "grammy";
import { connect } from "./tunnel.mjs";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { readFile, writeFile, unlink } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import process from "node:process";
import { preview } from "./preview.mjs";
const dir = join(homedir(), ".config", "werb0-lab"),
  pairFile = join(dir, "pair.url"),
  ownerFile = join(dir, "owner");
let tunnel,
  server,
  bot,
  closed = false,
  createdPair = false;
async function stop(code) {
  if (closed) return;
  closed = true;
  if (createdPair) await unlink(pairFile).catch(() => {});
  tunnel?.kill();
  server?.close();
  if (bot?.isRunning()) await bot.stop().catch(() => {});
  process.exit(code);
}
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"])
  process.once(signal, () => stop(0));
async function start() {
  const token = (await readFile(join(dir, "dev.token"), "utf8")).trim();
  bot = new Bot(token);
  await bot.init();
  if (bot.botInfo.username !== "werb0_lab_dev_bot") throw Error();
  if ((await bot.api.getWebhookInfo()).url) throw Error();
  console.log("Тестовый бот проверен.");
  let owner = Number(
    await readFile(ownerFile, "utf8").catch((e) => {
      if (e.code !== "ENOENT") throw e;
      return 0;
    }),
  );
  if (!Number.isSafeInteger(owner) || owner < 0) throw Error();
  let origin;
  server = createServer(
    { requestTimeout: 12000 },
    preview({ token, owner: () => owner, origin: () => origin }),
  );
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  let checked,
    expires = 0;
  async function ready(url) {
    if (!url) return false;
    if (checked === url && Date.now() < expires) return true;
    const ok = await globalThis
      .fetch(url, {
        redirect: "error",
        signal: globalThis.AbortSignal.timeout(16000),
      })
      .then(
        async (r) =>
          r.ok && (await r.text()).includes("<title>werb0 lab</title>"),
      )
      .catch(() => false);
    if (ok) {
      checked = url;
      expires = Date.now() + 60000;
    }
    return ok;
  }
  async function menu(url) {
    await bot.api.setChatMenuButton({
      chat_id: owner,
      menu_button: {
        type: "web_app",
        text: "Открыть",
        web_app: { url },
      },
    });
  }
  tunnel = connect(server.address().port, async (url) => {
    origin = url;
    if (!url) return;
    console.log(url);
    if (owner && (await ready(url)) && url === origin) {
      try {
        await menu(url);
        console.log("Меню Telegram обновлено.");
      } catch {
        console.log("Повторите /start для настройки меню.");
      }
    }
  });
  if (!owner) {
    const code = randomBytes(24).toString("hex");
    await writeFile(pairFile, "https://t.me/werb0_lab_dev_bot?start=" + code, {
      mode: 0o600,
    });
    createdPair = true;
    const until = Date.now() + 30 * 60000;
    bot.command("start", async (ctx, next) => {
      if (
        ctx.chat.type !== "private" ||
        owner ||
        ctx.match !== code ||
        Date.now() > until
      )
        return next();
      await writeFile(ownerFile, String(ctx.from.id), {
        flag: "wx",
        mode: 0o600,
      });
      owner = ctx.from.id;
      await unlink(pairFile);
      createdPair = false;
      console.log("Привязка завершена.");
      return next();
    });
  }
  bot.command("start", async (ctx) => {
    if (ctx.chat.type !== "private" || ctx.from.id !== owner) return;
    const url = origin;
    const available = (await ready(url)) && origin === url;
    if (!available) {
      await ctx.reply(
        "Аккаунт привязан к werb0 lab. Тестовый адрес пока недоступен. Когда он заработает, отправь /start ещё раз.",
      );
      return;
    }
    await menu(url);
    await ctx.reply(
      "werb0 lab · Тестовая версия\n\nЧетыре раздела с демонстрационными данными. Прогресс пока не сохраняется.",
      {
        reply_markup: new InlineKeyboard().webApp("Открыть werb0 lab", url),
      },
    );
  });
  bot.catch(() =>
    console.error("Не удалось выполнить команду тестового бота."),
  );
  await bot.start({
    allowed_updates: ["message"],
    onStart: () => console.log(owner ? "Готов к /start" : "Готов к привязке."),
  });
}
start().catch(() => {
  console.error("Не удалось запустить тестовый бот или туннель.");
  return stop(1);
});
