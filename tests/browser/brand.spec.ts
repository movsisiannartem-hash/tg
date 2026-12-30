import { test, expect } from "@playwright/test";
test("brand study and preview are unavailable in production", async ({
  request,
}) => {
  for (const path of [
    "/brand-identity",
    "/brand-identity/preview?name=werb0",
  ]) {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
  }
});
