import { after } from "next/server";
import { stripe } from "@/lib/server/stripe";
import { handleStripeEvent } from "@/lib/server/payments";
import { flushOutbox } from "@/lib/server/mail";
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET)
    return Response.json(
      { error: "Webhook nicht konfiguriert." },
      { status: 400 },
    );
  let event;
  try {
    event = stripe().webhooks.constructEvent(
      await request.text(),
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    return Response.json({ error: "Ungültige Signatur." }, { status: 400 });
  }
  try {
    const result = await handleStripeEvent(event);
    after(async () => {
      await flushOutbox();
    });
    return Response.json({ received: true, ...result });
  } catch {
    return Response.json(
      {
        error: "Verarbeitung fehlgeschlagen; erneute Zustellung erforderlich.",
      },
      { status: 500 },
    );
  }
}
