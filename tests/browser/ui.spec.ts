import { test, expect } from "@playwright/test";
test("review page is private in production", async ({ request }) => {
  const result = await request.get("/ui-components");
  expect(result.status()).toBe(404);
});
