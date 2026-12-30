import { test, expect } from "@playwright/test";
const base = "http://127.0.0.1:3000/brand-identity";
test("compare names, symbols, wordmarks, glass, profile and icon masks", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 940 });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 200));
  });
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const frame = (name: string) =>
    page.frameLocator('iframe[title="' + name + '"]');
  await page.goto(base, { waitUntil: "networkidle" });
  for (const label of ["werb0", "werb0 lab"])
    await expect(frame(label).locator("header")).toContainText(label);
  await button("Контраст").click();
  await button("Загрузка").click();
  for (const label of ["werb0", "werb0 lab"])
    await expect(frame(label).locator('main [data-face="1"]')).toHaveText(
      label,
    );
  await button("Символ").click();
  for (const name of ["Organic", "Abstract", "Signature"]) {
    await button(name).click();
    await expect(
      frame(name).getByRole("img", { name, exact: true }),
    ).toBeVisible();
  }
  await button("Профиль").click();
  await expect(frame("Signature").locator("h1")).toHaveText("Профиль");
  await expect(
    frame("Signature").getByRole("button", { name: /Resident/ }),
  ).toHaveCSS("background-image", /signature/i);
  await button("Контур").click();
  for (const [key, value] of [
    ["Исходный", "1"],
    ["Мягкий", "0.67"],
  ]) {
    const nav = frame(key).locator("nav");
    await expect(nav.getByRole("button")).toHaveCount(4);
    await expect
      .poll(() => nav.evaluate((el) => getComputedStyle(el, "::after").opacity))
      .toBe(value);
  }
  await button("Иконки и материал").click();
  await button("Круг").click();
  await expect(page.getByText("24 px")).toHaveCount(4);
  await page.getByRole("button", { name: /Abstract/ }).click();
  await expect(frame("werb0").locator("#organic-seed")).toHaveCSS(
    "background-image",
    /abstract/i,
  );
  expect(errors).toEqual([]);
});
test("compact marathon action clears glass on short phones and quick link opens templates", async ({
  page,
}) => {
  await page.goto(base + "/preview?name=werb0+lab&art=Organic&size=88", {
    waitUntil: "networkidle",
  });
  for (const [width, height, safe] of [
    [320, 568, 0],
    [360, 640, 0],
    [375, 667, 34],
    [390, 722, 34],
    [390, 844, 34],
    [430, 932, 34],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      (v) =>
        document.documentElement.style.setProperty(
          "--tg-safe-area-inset-bottom",
          v + "px",
        ),
      safe,
    );
    const cta = await page
      .getByRole("button", { name: "Продолжить", exact: true })
      .boundingBox();
    const nav = await page.getByRole("navigation").boundingBox();
    expect(nav!.y - cta!.y - cta!.height).toBeGreaterThan(8);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await page.getByRole("button", { name: /Шаблоны/ }).click();
  await expect(page.locator("h1")).toHaveText("Шаблоны");
});
test("mobile controls and independent previews", async ({ page }) => {
  await page.goto(base, { waitUntil: "networkidle" });
  for (const width of [320, 375, 390, 768, 1061, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("button", { name: /Настройки/ }).click();
  await page.getByRole("button", { name: "Organic", exact: true }).click();
  await page
    .getByRole("group", { name: "Выбор варианта" })
    .getByText("werb0", { exact: true })
    .click();
  await expect(page.locator('iframe[title="werb0"]')).toBeVisible();
  await expect(
    page.frameLocator('iframe[title="werb0"]').locator("#organic-seed"),
  ).toHaveCSS("background-image", /organic/i);
});
test("explicit replay keeps each name", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Загрузка" }).click();
  await page.getByText("Проиграть Organic").click();
  for (const label of ["werb0", "werb0 lab"]) {
    const splash = page
      .frameLocator('iframe[title="' + label + '"]')
      .getByRole("button", { name: "Пропустить заставку" });
    await expect(splash).toHaveText(label);
  }
});
test("approved brand is the default in the actual app", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:3000/", { waitUntil: "networkidle" });
  await expect(page).toHaveTitle("werb0 lab");
  const word = page.locator("header [data-face='0']");
  await expect(word).toHaveText("werb0 lab");
  await expect(word).toHaveCSS("font-weight", "540");
  const hero = page.locator("#organic-seed");
  await expect(hero).toHaveCSS("background-image", /werb0-organic\.webp/);
  expect((await hero.boundingBox())!.height).toBeCloseTo(844 * 0.29, 1);
  expect(
    await page
      .locator("nav")
      .evaluate((el) => getComputedStyle(el, "::after").opacity),
  ).toBe("0.67");
  await page.getByRole("navigation").getByText("Профиль").click();
  await expect(page.getByRole("button", { name: /Resident/ })).toHaveCSS(
    "background-image",
    /werb0-organic\.webp/,
  );
  await expect(page.locator("body")).not.toContainText("Digital Seed");
});
