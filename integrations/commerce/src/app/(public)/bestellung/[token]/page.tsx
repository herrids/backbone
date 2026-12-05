import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Clock, ArrowUpRight } from "lucide-react";
import { db } from "@/lib/server/db";
import { verifyOrderToken } from "@/lib/server/security";
import { Price } from "@/components/shop/price";
import { OrderSync } from "@/components/storefront/order-sync";
import type { Address } from "@/lib/commerce/types";
export const metadata: Metadata = {
  title: "Deine Bestellung",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default async function OrderPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const id = verifyOrderToken(token);
  if (!id) notFound();
  const o = await db().order.findUnique({
    where: { id },
    include: { items: true, membership: true },
  });
  if (!o) notFound();
  const paid = ["PAID", "REFUNDED", "PARTIALLY_REFUNDED"].includes(o.payment);
  const address = o.billingAddress as Address;
  const terms = o.termsSnapshot as {
    legal?: { title: string; body: string; version: string }[];
    deliveryInfo?: string;
    pickupInfo?: string;
  };
  return (
    <div className="club-container club-page club-order-confirmation">
      <OrderSync
        orderId={o.id}
        paid={paid}
        pending={o.payment === "PENDING"}
        lines={o.items
          .filter((i) => i.kind !== "MEMBERSHIP")
          .map((i) => ({ variantId: i.variantId, quantity: i.quantity }))}
      />
      <p className="eyebrow">{o.number}</p>
      <div className="confirmation-icon">
        {paid ? <Check size={30} /> : <Clock size={30} />}
      </div>
      <h1>
        {paid
          ? "Danke für deinen Beitrag."
          : o.payment === "PENDING"
            ? "Deine Zahlung wird geprüft."
            : "Zahlung nicht abgeschlossen."}
      </h1>
      <p>
        {paid
          ? `Die Bestätigung geht an ${o.email}.`
          : o.payment === "PENDING"
            ? "Wir warten auf die bestätigte Rückmeldung von Stripe. Diese Ansicht aktualisiert sich automatisch."
            : "Es liegt keine bestätigte Zahlung vor. Du kannst eine neue Bestellung starten."}
      </p>
      {o.membership && (
        <div className="club-notice">
          {o.membership.admission === "APPROVED"
            ? "Deine Aufnahme ist bestätigt."
            : "Dein Mitgliedschaftsantrag wird separat geprüft. Die Zahlung allein bestätigt keine Aufnahme."}
          <Link href={`/mitgliedschaft/${token}`} className="text-link">
            Antrag & Mitgliedschaft verwalten <ArrowUpRight size={16} />
          </Link>
        </div>
      )}
      <div className="club-confirmation-details">
        <section>
          <h2>Deine Auswahl</h2>
          {o.items.map((i) => (
            <div className="summary-row" key={i.id}>
              <span>
                {i.quantity} × {i.name} · {i.variantName}
                <small>{i.taxLabel}</small>
              </span>
              <Price amount={i.unitPrice * i.quantity} />
            </div>
          ))}
          <div className="summary-row">
            <span>Versand</span>
            <Price amount={o.shipping} />
          </div>
          <div className="summary-row summary-total">
            <strong>Gesamt</strong>
            <Price amount={o.total} />
          </div>
          <p>
            Enthaltene Steuer: <Price amount={o.tax} />
          </p>
          {o.refunded > 0 && (
            <p>
              Erstattet: <Price amount={o.refunded} />
            </p>
          )}
        </section>
        <section>
          <h2>Bestellinformationen</h2>
          <p>
            {address.name}
            <br />
            {address.street}
            <br />
            {address.postalCode} {address.city}
            <br />
            Deutschland
          </p>
          <p>
            Zahlungsstatus:{" "}
            {o.payment === "PAID"
              ? "Bezahlt"
              : o.payment === "PENDING"
                ? "Ausstehend"
                : o.payment === "REFUNDED"
                  ? "Erstattet"
                  : o.payment === "PARTIALLY_REFUNDED"
                    ? "Teilweise erstattet"
                    : "Nicht abgeschlossen"}
          </p>
          <p>
            {o.deliveryMethod === "none"
              ? "Kein Versand erforderlich."
              : o.deliveryMethod === "pickup"
                ? `Abholung: ${terms.pickupInfo || ""}`
                : terms.deliveryInfo}
          </p>
          {o.trackingNumber && (
            <p>
              Sendung: {o.trackingCarrier} · {o.trackingNumber}
              {o.trackingUrl && (
                <a
                  className="text-link"
                  href={o.trackingUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  Sendung verfolgen <ArrowUpRight size={14} />
                </a>
              )}
            </p>
          )}
        </section>
      </div>
      <section className="confirmed-terms">
        <h2>Deine bestätigten Bedingungen</h2>
        {terms.legal?.map((l, i) => (
          <details key={i}>
            <summary>
              {l.title} · {l.version}
            </summary>
            <p className="whitespace-pre-line">{l.body}</p>
          </details>
        ))}
      </section>
      <Link href="/shop" className="primary-link">
        Zurück zum Shop <ArrowUpRight size={16} />
      </Link>
    </div>
  );
}
