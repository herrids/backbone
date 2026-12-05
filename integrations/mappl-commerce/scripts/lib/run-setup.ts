import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "../../src/generated/prisma/client";
import { lockSetup } from "./setup";

export async function runSetup(
  work: (tx: Prisma.TransactionClient) => Promise<void>,
) {
  if (!process.env.DATABASE_URL)
    throw new Error("DATABASE_URL fehlt. Die Einrichtung benötigt PostgreSQL.");
  const client = new PrismaClient({
    adapter: new PrismaPg({
      connectionString:
        process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL,
    }),
  });
  try {
    await client.$transaction(
      async (tx) => {
        await lockSetup(tx);
        await work(tx);
      },
      { maxWait: 30_000, timeout: 60_000 },
    );
  } finally {
    await client.$disconnect();
  }
}
