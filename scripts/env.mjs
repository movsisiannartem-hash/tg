import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
const secret = () => randomBytes(24).toString("hex");
writeFileSync(
  ".env",
  "DB_DEV_PASSWORD=" + secret() + "\nDB_TEST_PASSWORD=" + secret() + "\n",
  { flag: "wx", mode: 0o600 },
);
