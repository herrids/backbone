import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import {
  shipOrder,
  cancelOrder,
  refundOrder,
} from "@/lib/server/admin-actions";
import { toViewOrder } from "@/lib/server/admin-data";
import { OrderDetail } from "@/components/admin/order-detail";
import { Price } from "@/components/shop/price";
import { ActionForm } from "@/components/management/action-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Address } from "@/lib/commerce/types";
export default async function OrderDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const o = await db().order.findUnique({
    where: { id: (await params).id },
    include: { items: true, membership: true },
  });
  if (!o) notFound();
  const billing = o.billingAddress as Address;
  return (
    <>
      <header className="manage-heading">
        <Link href="/admin/bestellungen" className="text-link">
          ← Alle Bestellungen
        </Link>
        <h1>{o.number}</h1>
        <p>
          {o.createdAt.toLocaleString("de-DE", { timeZone: "Europe/Berlin" })}
        </p>
      </header>
      <OrderDetail order={toViewOrder(o)} />
      <section className="manage-panel">
        <h2>Rechnung & Zahlung</h2>
        <p>
          {billing.name}
          <br />
          {billing.street}
          <br />
          {billing.postalCode} {billing.city}
          <br />
          {o.email}
        </p>
        <p>
          Enthaltene Steuer: <Price amount={o.tax} /> · Erstattet:{" "}
          <Price amount={o.refunded} />
        </p>
        {o.stripeSessionId && (
          <p className="manage-reference">
            Stripe Checkout: {o.stripeSessionId}
          </p>
        )}
        {o.membership && (
          <Link
            href={`/admin/mitglieder/${o.membership.id}`}
            className="text-link"
          >
            Mitgliedschaftsantrag öffnen →
          </Link>
        )}
      </section>
      {["PAID", "PARTIALLY_REFUNDED"].includes(o.payment) &&
        o.fulfillment === "OPEN" && (
          <section className="manage-panel">
            <h2>
              {o.deliveryMethod === "pickup"
                ? "Abholung bestätigen"
                : "Versand bestätigen"}
            </h2>
            <ActionForm
              action={shipOrder}
              fields={{ orderId: o.id }}
              label={
                o.deliveryMethod === "pickup"
                  ? "Als abgeholt markieren"
                  : "Als versendet markieren"
              }
            >
              {o.deliveryMethod !== "pickup" && (
                <>
                  <div className="form-two">
                    <div className="form-field">
                      <Label htmlFor="carrier">Versanddienst</Label>
                      <Input id="carrier" name="trackingCarrier" required />
                    </div>
                    <div className="form-field">
                      <Label htmlFor="tracking">Sendungsnummer</Label>
                      <Input id="tracking" name="trackingNumber" required />
                    </div>
                  </div>
                  <div className="form-field">
                    <Label htmlFor="tracking-url">
                      Sendungsverfolgung (HTTPS, optional)
                    </Label>
                    <Input id="tracking-url" name="trackingUrl" type="url" />
                  </div>
                </>
              )}
              {o.deliveryMethod === "pickup" && (
                <>
                  <input type="hidden" name="trackingCarrier" value="" />
                  <input type="hidden" name="trackingNumber" value="" />
                  <input type="hidden" name="trackingUrl" value="" />
                </>
              )}
              <p>Eine Bestätigung wird per E-Mail eingeplant.</p>
            </ActionForm>
          </section>
        )}
      {o.trackingNumber && (
        <section className="manage-panel">
          <h2>Versandinformationen</h2>
          <p>
            {o.trackingCarrier} · {o.trackingNumber}
          </p>
          {o.trackingUrl && (
            <a href={o.trackingUrl} target="_blank" rel="noreferrer">
              Sendungsverfolgung öffnen →
            </a>
          )}
        </section>
      )}
      {o.payment === "PENDING" && (
        <section className="manage-panel">
          <h2>Offene Bestellung stornieren</h2>
          <p>
            Die Stripe-Zahlungsseite wird zuerst geschlossen. Erst danach werden
            Reservierungen freigegeben.
          </p>
          <ActionForm
            action={cancelOrder}
            fields={{ orderId: o.id }}
            label="Offene Zahlung stornieren"
            destructive
          />
        </section>
      )}
      {["PAID", "PARTIALLY_REFUNDED"].includes(o.payment) && (
        <section className="manage-panel">
          <h2>Verbleibenden Betrag erstatten</h2>
          <p>
            Restbetrag: <Price amount={o.total - o.refunded} />. Die Zahlung
            wird bei Stripe erstattet. Retouren bitte separat im Bestand
            erfassen.
          </p>
          {o.stripePaymentIntentId ? (
            <ActionForm
              action={refundOrder}
              fields={{ orderId: o.id }}
              label="Erstattung verbindlich beauftragen"
              destructive
            >
              <label className="choice-label">
                <input type="checkbox" name="confirm" required />
                Ich möchte den verbleibenden Betrag erstatten.
              </label>
            </ActionForm>
          ) : (
            <p>
              Diese Beitragszahlung bitte im Stripe-Dashboard über die
              zugehörige Rechnung erstatten.
            </p>
          )}
        </section>
      )}
    </>
  );
}
