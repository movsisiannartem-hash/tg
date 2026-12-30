import { test, expect } from "@playwright/test";
test("design review is not available in production", async ({ request }) => {
  const result = await request.get("/design-foundation");
  expect(result.status()).toBe(404);
});
