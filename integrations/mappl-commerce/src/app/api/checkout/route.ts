import { checkoutSchema } from "@/lib/commerce/validation";
import { startCheckout } from "@/lib/server/checkout";
import {
  assertOrigin,
  rateLimit,
  safeError,
  hash,
  readJsonLimited,
} from "@/lib/server/security";
export async function POST(request: Request) {
  try {
    assertOrigin(request);
    if (Number(request.headers.get("content-length")) > 30000)
      return Response.json(
        { error: "Die Anfrage ist zu groß." },
        { status: 413 },
      );
    const parsed = checkoutSchema.safeParse(await readJsonLimited(request));
    if (!parsed.success)
      return Response.json(
        {
          error: parsed.error.issues[0]?.message || "Bitte die Angaben prüfen.",
        },
        { status: 400 },
      );
    if (process.env.DATABASE_URL) {
      await rateLimit(
        `checkout:email:${hash(parsed.data.email.toLowerCase())}`,
      );
      await rateLimit(
        `checkout:ip:${request.headers.get("x-real-ip") || "local"}`,
        60,
      );
    }
    return Response.json(await startCheckout(parsed.data));
  } catch (e) {
    const { error, status } = safeError(e);
    return Response.json({ error }, { status });
  }
}
