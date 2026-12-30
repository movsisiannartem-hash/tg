import { test, expect } from "@playwright/test";
test("navigation preview is private in production", async ({ request }) => {
  const result = await request.get("/navigation-glass");
  expect(result.status()).toBe(404);
});
