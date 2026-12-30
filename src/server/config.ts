export function databaseUrl(env: NodeJS.ProcessEnv) {
  const test = env.SEED_DATABASE === "test";
  if (env.SEED_DATABASE !== undefined && !test)
    throw new Error("Invalid SEED_DATABASE");
  const password = test ? env.DB_TEST_PASSWORD : env.DB_DEV_PASSWORD;
  if (
    !password ||
    !/^[a-f0-9]{48}$/.test(password) ||
    env.DB_TEST_PASSWORD === env.DB_DEV_PASSWORD
  )
    throw new Error("Invalid database configuration. Check .env");
  return (
    "postgresql://app:" +
    password +
    "@127.0.0.1:" +
    (test ? "5434/seed_test" : "5433/seed_dev")
  );
}
