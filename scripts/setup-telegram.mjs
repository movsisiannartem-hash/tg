import { mkdir, writeFile, rename, chmod } from "node:fs/promises";
import { homedir } from "node:os";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import process from "node:process";
const dir = join(homedir(), ".config", "werb0-lab");
async function setup() {
  let input = "";
  for await (const part of process.stdin) input += part;
  const token = input.trim();
  if (!/^\d{5,16}:[\w-]{30,64}$/.test(token)) return "Неверный формат токена.";
  const result = await globalThis.fetch(
    "https://api.telegram.org/bot" + token + "/getMe",
    { redirect: "error", signal: globalThis.AbortSignal.timeout(12000) },
  );
  if (!result.ok) return "Telegram отклонил запрос. Проверьте токен.";
  const { result: bot } = await result.json();
  if (!bot.is_bot || bot.username !== "werb0_lab_dev_bot")
    return "Это другой бот. Его токен не сохранён.";
  await mkdir(dir, { recursive: true, mode: 0o700 });
  await chmod(dir, 0o700);
  const tmp = join(dir, randomBytes(16).toString("hex"));
  await writeFile(tmp, token, { flag: "wx", mode: 0o600 });
  await rename(tmp, join(dir, "dev.token"));
  process.stdout.write(
    "Готово. Токен @werb0_lab_dev_bot проверен и сохранён.\n",
  );
}
try {
  const error = await setup();
  if (error) {
    process.stderr.write(error + "\n");
    process.exitCode = 1;
  }
} catch {
  process.stderr.write(
    "Не удалось проверить Telegram или сохранить токен на Mac. Повторите попытку.\n",
  );
  process.exitCode = 1;
}
