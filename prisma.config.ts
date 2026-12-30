import { config } from "dotenv";
import { defineConfig } from "prisma/config";
import { databaseUrl } from "./src/server/config";
config({ quiet: true });
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: databaseUrl(process.env) },
});
