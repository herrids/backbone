import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Prisma } from "@/generated/prisma/client";
const globalDb = globalThis as unknown as { commerceDb?: PrismaClient };
export function db() {
  if (!process.env.DATABASE_URL)
    throw new Error(
      "DATABASE_URL fehlt. Bitte zuerst die Datenbank konfigurieren.",
    );
  if (!globalDb.commerceDb)
    globalDb.commerceDb = new PrismaClient({
      adapter: new PrismaPg({
        connectionString: process.env.DATABASE_URL,
        max: 5,
      }),
    });
  return globalDb.commerceDb;
}
export type Transaction = Prisma.TransactionClient;
export async function transaction<T>(
  fn: (tx: Transaction) => Promise<T>,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await db().$transaction(fn, {
        isolationLevel: "Serializable",
        maxWait: 10000,
        timeout: 15000,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034" &&
        attempt < 4
      )
        continue;
      throw error;
    }
  }
}
