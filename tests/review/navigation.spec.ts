import { test, expect } from "@playwright/test";
const variants = ["Floating Glass", "Minimal Glass", "Adaptive Capsule"];
const sections = ["Главная", "Обучение", "Ресурсы", "Профиль"];
const url = "http://127.0.0.1:3000/navigation-glass";

for (const width of [320, 390, 768, 820, 844, 1024, 1440]) {
  test("navigation and overlays " + width, async ({ page }) => {
    const height = width === 844 ? 390 : width === 320 ? 568 : 844;
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto(url, { waitUntil: "networkidle" });
    const btn = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const nav = page.getByRole("navigation");
    const feed = page.getByRole("region");
    const mobile = width <= 820;
    const settings = async () => {
      if (mobile) await btn("Настройки стенда").click();
    };
    await expect(nav).toHaveCount(1);
    await feed.evaluate((el) => (el.scrollTop = 230));
    const offset = await feed.evaluate((el) => el.scrollTop);
    for (const variant of variants) {
      await btn(variant).click();
      await expect(nav).toHaveAccessibleName("Разделы · " + variant);
      expect(await feed.evaluate((el) => el.scrollTop)).toBe(offset);
      for (const tab of sections) {
        await nav.getByRole("button", { name: tab }).click();
        await expect(nav.locator("[aria-current]")).toHaveAccessibleName(tab);
        expect(
          await nav.evaluate((el) =>
            [...el.querySelectorAll("button")].every(
              (b) => b.offsetHeight >= 44 && b.offsetWidth >= 44,
            ),
          ),
        ).toBe(true);
      }
    }
    await btn(mobile ? "Сравнить варианты" : "Сравнить три варианта").click();
    await expect(nav).toHaveCount(3);
    await nav.nth(1).getByRole("button", { name: "Обучение" }).click();
    await expect(
      page.locator("nav [aria-current][aria-label=Обучение]"),
    ).toHaveCount(3);
    await btn("Floating Glass").click();
    expect(await feed.evaluate((el) => el.scrollTop)).toBe(offset);
    await settings();
    await page.getByRole("switch", { name: "Матовая панель" }).click();
    await page.getByRole("switch", { name: "Снизить движение" }).click();
    await btn("Окно").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(nav).toHaveAttribute("data-matte", "true");
    expect(
      await nav.evaluate(
        (el) => getComputedStyle(el, "::before").backdropFilter,
      ),
    ).toBe("none");
    await settings();
    await btn("Уведомление").click();
    await expect(page.getByRole("status")).toHaveText("Прогресс сохранён");
    await btn("Скрыть уведомление").click();
    await expect(page.getByRole("status")).toHaveCount(0);
    await feed.evaluate((el) => (el.scrollTop = el.scrollHeight));
    const last = await btn("В начало примера").boundingBox();
    const dock = await nav.boundingBox();
    expect(last!.y + last!.height).toBeLessThan(dock!.y);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    expect(errors).toEqual([]);
  });
}
test("safe area and touch keyboard", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => {
      const root = document.documentElement.style;
      root.setProperty("--tg-safe-area-inset-bottom", "34px");
      root.setProperty("--tg-content-safe-area-inset-bottom", "8px");
    });
    const nav = page.getByRole("navigation");
    const box = await nav.boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(844 - 42);
    const field = page.getByRole("searchbox");
    await field.tap();
    await page.setViewportSize({ width: 390, height: 484 });
    await field.fill("аудит");
    await expect(nav).toHaveCount(0);
    await expect(field).toBeInViewport();
    await field.press("Enter");
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(nav).toBeVisible();
  } finally {
    await page.close();
  }
});
test("rapid retarget and motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(url, { waitUntil: "networkidle" });
  const nav = page.getByRole("navigation");
  for (const name of variants) {
    await page.getByRole("button", { name, exact: true }).click();
    await nav.evaluate((el) => {
      const b = el.querySelectorAll("button");
      for (const i of [1, 3, 0, 2])
        b[i].dispatchEvent(
          new MouseEvent("click", { bubbles: true, detail: 1 }),
        );
    });
    await expect(nav.locator("[aria-current]")).toHaveAccessibleName("Ресурсы");
    await page.waitForTimeout(330);
    const delta = await nav.evaluate((el) => {
      const a = el.querySelector("[aria-current]")!.getBoundingClientRect(),
        b = el.querySelector("span[aria-hidden=true]")!.getBoundingClientRect();
      return Math.abs(a.x + a.width / 2 - b.x - b.width / 2);
    });
    expect(delta).toBeLessThan(1);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await nav.getByRole("button", { name: "Главная" }).click();
  expect(
    await nav.evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
});
