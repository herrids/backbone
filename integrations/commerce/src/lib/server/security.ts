import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { ShopError } from "@/lib/commerce/rules";
import { db } from "./db";
export function appUrl() {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
}
export function assertOrigin(request: Request) {
  if (request.headers.get("origin") !== appUrl())
    throw new ShopError("Diese Anfrage ist nicht erlaubt.", 403);
}
export function hash(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
export function orderToken(id: string) {
  const secret = process.env.ORDER_ACCESS_SECRET;
  if (!secret || secret.length < 32)
    throw new ShopError("Der Bestellzugang ist noch nicht konfiguriert.", 503);
  return `${id}.${createHmac("sha256", secret).update(`order:${id}`).digest("base64url")}`;
}
export function verifyOrderToken(token: string) {
  const id = token.split(".")[0];
  if (!id || token.length > 200) return null;
  const expected = Buffer.from(orderToken(id));
  const actual = Buffer.from(token);
  return actual.length === expected.length && timingSafeEqual(actual, expected)
    ? id
    : null;
}
export async function rateLimit(key: string, max = 10, seconds = 300) {
  const bucket = Math.floor(Date.now() / (seconds * 1000));
  const k = hash(`${key}:${bucket}`);
  const result = await db().rateLimit.upsert({
    where: { key: k },
    create: { key: k, count: 1, lastRequest: BigInt(Date.now()) },
    update: { count: { increment: 1 }, lastRequest: BigInt(Date.now()) },
  });
  if (result.count > max)
    throw new ShopError(
      "Zu viele Versuche. Bitte in einigen Minuten erneut versuchen.",
      429,
    );
}
export function safeError(error: unknown): { error: string; status: number } {
  if (error instanceof ShopError)
    return { error: error.message, status: error.status };
  return {
    error:
      "Die Anfrage konnte gerade nicht verarbeitet werden. Bitte erneut versuchen.",
    status: 500,
  };
}
export function cronAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 32) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(request.headers.get("authorization") || "");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function readJsonLimited(
  request: Request,
  limit = 30000,
): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new ShopError("Leere Anfrage.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const result = await reader.read();
      if (result.done) break;
      size += result.value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw new ShopError("Die Anfrage ist zu groß.", 413);
      }
      chunks.push(result.value);
    }
    try {
      return JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      throw new ShopError("Ungültige Anfrage.");
    }
  } finally {
    reader.releaseLock();
  }
}
