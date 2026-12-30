import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { databaseUrl } from "./config";
const cache = globalThis as typeof globalThis & { db?: PrismaClient };
export function database() {
  return (cache.db ??= new PrismaClient({
    adapter: new PrismaPg({
      connectionString: databaseUrl(process.env),
      connectionTimeoutMillis: 2000,
      statement_timeout: 2000,
      max: 5,
    }),
  }));
}
