import { test, expect } from "@playwright/test";
const url = "http://127.0.0.1:3000/";
for (const width of [320, 390, 768, 844, 900, 1440]) {
  test("shell " + width, async ({ page }) => {
    const height = width === 844 ? 390 : width === 320 ? 568 : 844;
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text() + " " + m.location().url);
    });
    await page.goto(url, { waitUntil: "networkidle" });
    const nav = page.getByRole("navigation");
    const main = page.getByRole("main");
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const bot = () =>
      expect(page.getByRole("link", { name: /Lead Finder/ })).toHaveAttribute(
        "href",
        "https://t.me/leadssfinder_bot",
      );
    for (const name of ["Главная", "Обучение", "Ресурсы", "Профиль"]) {
      await nav.getByRole("button", { name }).click();
      await expect(nav.locator("[aria-current]")).toHaveAccessibleName(name);
      await expect(main.locator("h1")).toContainText(
        name === "Главная" ? "Твой путь" : name,
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      if (name !== "Ресурсы")
        await expect(main.getByRole("progressbar")).toHaveAttribute(
          "aria-valuenow",
          "3",
        );
      if (name === "Главная" || name === "Ресурсы") await bot();
      if (name === "Обучение") {
        if (height >= 568) {
          const action = await button("Продолжить").boundingBox();
          expect(action!.y + action!.height).toBeLessThan(
            (await nav.boundingBox())!.y,
          );
        }
        await button("Resident").click();
        await expect(main.getByText("В разработке")).toBeVisible();
        const courses = main.locator(
          'button[aria-describedby="program-status"]',
        );
        await expect(courses).toHaveCount(3);
        for (const course of await courses.all())
          await expect(course).toHaveAccessibleDescription("В разработке");
        await button("Все").click();
      }
      await page.evaluate(() =>
        scrollTo(0, document.documentElement.scrollHeight),
      );
      const last = await main.locator("a,button").last().boundingBox();
      expect(last!.y + last!.height).toBeLessThan((await nav.boundingBox())!.y);
    }
    await page.getByRole("switch").click();
    await expect(page.getByRole("switch")).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await nav.getByText("Ресурсы").click();
    await main.getByText("Промпты", { exact: true }).click();
    await button("Закладка · Составление ТЗ").click();
    await button("Назад").click();
    await expect(main.locator("h1")).toHaveText("Ресурсы");
    await main.getByText("Избранное").click();
    await expect(main.getByText("Составление ТЗ")).toBeVisible();
    await nav.getByText("Главная").click();
    await button("Оставить заявку").click();
    await expect(
      page.getByRole("dialog").getByRole("button", { name: /Отправка/ }),
    ).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
test("shell search, direct entry and touch keyboard", async ({ browser }) => {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  try {
    await p.goto(url + "#resources", { waitUntil: "networkidle" });
    await p.evaluate(() =>
      document.documentElement.style.setProperty(
        "--tg-safe-area-inset-bottom",
        "34px",
      ),
    );
    const nav = p.getByRole("navigation");
    const box = await nav.boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(810);
    const field = p.getByRole("searchbox");
    await field.tap();
    await p.setViewportSize({ width: 390, height: 484 });
    await field.fill("аудит");
    await expect(nav).toHaveCount(0);
    await expect(p.getByText("Аудит готового сайта")).toBeVisible();
    await field.fill("ыыыы");
    await expect(p.getByText(/Ничего не найдено/)).toBeVisible();
    await field.press("Enter");
    await p.setViewportSize({ width: 390, height: 844 });
    await expect(nav).toBeVisible();
  } finally {
    await p.close();
  }
});
