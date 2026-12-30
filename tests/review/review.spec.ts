import { test, expect } from "@playwright/test";
for (const width of [320, 390, 768, 1440]) {
  test("interactive component review " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto("http://127.0.0.1:3000/ui-components", {
      waitUntil: "networkidle",
    });
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const modal = page.getByRole("dialog");
    const checkWidth = async () =>
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    await checkWidth();
    await page.getByRole("switch", { name: "Компактно" }).click();
    await button("Продолжить").click();
    await modal.getByText("Собрать первый экран").waitFor();
    await page.keyboard.press("Escape");
    await expect(button("Продолжить")).toBeFocused();
    await page.getByText("Собрать первый экран", { exact: true }).click();
    await expect(
      page.getByRole("progressbar", { name: "Выполнено заданий" }),
    ).toHaveAttribute("aria-valuenow", "3");
    await expect(
      page.getByRole("progressbar", { name: "Пройдено уроков" }),
    ).toHaveAttribute("aria-valuenow", "3");
    for (let i = 4; i <= 7; i++) {
      await page.locator("#practice").getByText("Завершить урок").click();
      await modal.getByRole("button", { name: "Завершить урок" }).click();
      await expect(
        page.getByRole("progressbar", { name: "Пройдено уроков" }),
      ).toHaveAttribute("aria-valuenow", String(i));
    }
    await button("Посмотреть итоги").first().click();
    await modal.getByText("Начать пример заново").click();
    await expect(button("Начать бесплатно")).toBeVisible();
    await button("Сбросить").click();
    await button("Подробнее").click();
    await expect(
      modal.getByRole("button", { name: "В разработке" }),
    ).toBeDisabled();
    await button("Закрыть").click();
    await button("Карточки").click();
    await checkWidth();
    await button("Закладка · Коммерческое предложение").click();
    await button("Избранное").click();
    await expect(page.locator("#resources article")).toHaveCount(2);
    await page.getByRole("searchbox").fill("КоММ");
    await button("Список").click();
    await expect(page.locator("#resources article")).toHaveCount(1);
    await page.getByRole("searchbox").fill("xyz");
    await button("Показать все материалы").click();
    await expect(page.locator("#resources article")).toHaveCount(6);
    await button("Обсудить участие").click();
    await button("К форме заявки").click();
    const field = page.getByLabel("Чему хочешь научиться?");
    await expect(field).toBeFocused();
    await button("Проверить заявку").click();
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await field.fill("Собрать свой первый сайт");
    await button("Проверить заявку").click();
    await checkWidth();
    await button("Подтвердить пример").click();
    await expect(page.getByText("Заявка проверена без отправки")).toBeVisible();
    await button("Повторить").click();
    await expect(page.getByText("Библиотека обновлена").first()).toBeVisible();
    await button("Пусто").click();
    await expect(button("К ресурсам")).toBeVisible();
    await button("Загрузка").click();
    await expect(page.getByText("Загружаем материалы…")).toBeVisible();
    await checkWidth();
    expect(errors).toEqual([]);
  });
}
