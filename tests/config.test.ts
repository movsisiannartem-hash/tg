import { expect, test } from "vitest";
import { databaseUrl } from "../src/server/config";
const env = {
  ...process.env,
  SEED_DATABASE: undefined,
  DB_DEV_PASSWORD: "a".repeat(48),
  DB_TEST_PASSWORD: "b".repeat(48),
};
test("local databases are isolated", () => {
  expect(databaseUrl(env)).toContain("5433/seed_dev");
  expect(databaseUrl({ ...env, SEED_DATABASE: "test" })).toContain(
    "5434/seed_test",
  );
});
test("invalid configuration fails closed", () => {
  for (const input of [
    { DB_DEV_PASSWORD: undefined },
    { DB_TEST_PASSWORD: env.DB_DEV_PASSWORD },
    { SEED_DATABASE: "prod" },
    { DB_DEV_PASSWORD: "invalid" },
  ])
    expect(() => databaseUrl({ ...env, ...input })).toThrow(/Invalid/);
});
