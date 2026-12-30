import { test, expect } from "@playwright/test";
test("page and migrated database", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Твой путь",
  );
  await expect(page.getByRole("navigation")).toBeVisible();
  const response = await page.request.get("/api/health");
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ app: "ok", database: "ok" });
});
