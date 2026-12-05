import { cronAuthorized } from "@/lib/server/security";
import { db, transaction } from "@/lib/server/db";
import { ensureStripeSession } from "@/lib/server/checkout";
import { releasePending, settleSession } from "@/lib/server/payments";
import { flushOutbox } from "@/lib/server/mail";
export async function GET(request: Request) {
  if (!cronAuthorized(request))
    return Response.json({ error: "Nicht autorisiert." }, { status: 401 });
  let reconciled = 0;
  const pending = await db().order.findMany({
    where: {
      payment: "PENDING",
      createdAt: { lt: new Date(Date.now() - 60000) },
    },
    take: 30,
    orderBy: { createdAt: "asc" },
  });
  for (const order of pending) {
    try {
      const session = await ensureStripeSession(order.id);
      if (session.payment_status === "paid") {
        await transaction((tx) => settleSession(tx, session));
        reconciled++;
      } else if (session.status === "expired") {
        await transaction((tx) => releasePending(tx, order.id));
        reconciled++;
      }
    } catch {
      /* Uncertain Stripe outcomes retain reservations for safe reconciliation. */
    }
  }
  await db().rateLimit.deleteMany({
    where: { lastRequest: { lt: BigInt(Date.now() - 86400000) } },
  });
  return Response.json({ reconciled, mail: await flushOutbox() });
}
