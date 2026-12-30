import { test, expect } from "@playwright/test";
const url = "http://127.0.0.1:3000/";
test("first launch, automatic exit, repeat and skip", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const splash = page.getByRole("button", { name: "Пропустить заставку" });
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/werb0-organic.webp", async (route) => {
    await pending;
    await route.continue();
  });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await expect(splash).toBeVisible();
  await expect(splash).toHaveText("werb0 lab");
  await expect(splash.locator("span")).toHaveCSS(
    "background-image",
    /werb0-organic-growth.webp/,
  );
  release();
  await expect(splash).toBeHidden({ timeout: 3000 });
  await expect(page.getByRole("navigation")).toBeVisible();
  await page.reload();
  await expect(splash).toHaveCount(0);
  await page.goto(url + "?intro=1");
  await splash.click();
  await expect(splash).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("skip animation and asset on deep link or reduced motion", async ({
  page,
}) => {
  let requests = 0;
  page.on("request", (r) => {
    if (r.url().includes("organic-growth")) requests++;
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(url + "#profile");
  const main = page.getByRole("main");
  await expect(main.locator("h1")).toHaveText("Профиль");
  const order = await main.evaluate((el) =>
    ["Моё обучение", "Избранное", "Resident", "Настройки"].map((s) =>
      (el.textContent ?? "").indexOf(s),
    ),
  );
  expect(order[0]).toBeGreaterThan(0);
  expect(order).toEqual([...order].sort((a, b) => a - b));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url + "?intro=1");
  await expect(
    page.getByRole("button", { name: "Пропустить заставку" }),
  ).toHaveCount(0);
  expect(requests).toBe(0);
});
test("resource context, empty bookmarks and search recovery", async ({
  page,
}) => {
  await page.goto(url + "#resources");
  const main = page.getByRole("main");
  await main.getByText("Избранное").click();
  await expect(page.locator("nav [aria-current]")).toHaveAccessibleName(
    "Ресурсы",
  );
  const marks = page.getByRole("button", { name: /Закладка ·/ });
  await marks.first().click();
  await marks.first().click();
  await main.getByText("К ресурсам").click();
  await page.getByRole("searchbox").fill("zzz");
  await main.getByText("Сбросить поиск").click();
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(main.getByText("Библиотека")).toBeVisible();
});

test("fast home preserves the first growth cycle", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  const splash = page.locator('button[data-growing="true"]');
  await expect(splash).toBeVisible();
  await page.waitForTimeout(900);
  await expect(splash).toBeVisible();
  await expect(splash).toBeHidden({ timeout: 3000 });
});
test("no moving rim or duplicate category glyphs", async ({ page }) => {
  await page.goto(url + "#resources", { waitUntil: "networkidle" });
  const nav = page.getByRole("navigation");
  const edge = () =>
    nav.evaluate((el) => getComputedStyle(el, "::after").backgroundImage);
  const before = await edge();
  await nav.hover({ position: { x: 120, y: 20 } });
  expect(await edge()).toBe(before);
  for (const label of ["Промпты", "Референсы", "Шаблоны", "Избранное"]) {
    await page.locator("main").getByText(label, { exact: true }).click();
    await expect(page.locator("main article").first()).toBeVisible();
    await expect(
      page.locator("main article button:first-child > svg"),
    ).toHaveCount(0);
    if (label === "Референсы") {
      await expect(page.locator("main article")).toHaveCount(2);
      await expect(
        page.getByText(/Два источника доступны бесплатно/),
      ).toBeVisible();
    }
    await page.getByRole("button", { name: "Назад" }).click();
  }
});
