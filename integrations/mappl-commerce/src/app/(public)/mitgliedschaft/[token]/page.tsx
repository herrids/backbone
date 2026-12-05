import type { Metadata } from "next";
import { billingLabel } from "@/lib/commerce/labels";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/server/db";
import { verifyOrderToken } from "@/lib/server/security";
import { requestCancellation } from "@/lib/server/member-actions";
import { ActionForm } from "@/components/management/action-form";
import { Price } from "@/components/shop/price";
export const metadata: Metadata = {
  title: "Deine Mitgliedschaft",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
const admissions = {
  APPLIED: "Dein Antrag wird geprüft.",
  APPROVED: "Deine Aufnahme ist bestätigt.",
  REJECTED: "Dein Antrag wurde abgelehnt.",
  ENDED: "Deine Mitgliedschaft wurde beendet.",
};
export default async function MembershipManagement({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const id = verifyOrderToken(token);
  if (!id) notFound();
  const m = await db().membership.findUnique({
    where: { orderId: id },
    include: { invoices: { orderBy: { createdAt: "desc" }, take: 100 } },
  });
  if (!m) notFound();
  return (
    <div className="club-container club-page club-member-management">
      <header className="club-page-heading">
        <p className="eyebrow">Dein persönlicher Bereich</p>
        <h1>Hallo, {m.name}.</h1>
        <p>
          {m.admission === "ENDED" &&
          m.endedAt &&
          m.endedAt.getTime() > Date.now()
            ? `Die Beendigung ist zum ${m.endedAt.toLocaleDateString("de-DE")} vorgemerkt.`
            : admissions[m.admission]}
        </p>
      </header>
      <section className="manage-panel">
        <h2>Dein Antrag & Beitrag</h2>
        <p>Kontakt: {m.email}</p>
        <p>Zahlungsstatus: {billingLabel(m.billingStatus)}</p>
        <p>
          Beitrag: <Price amount={m.contribution} />
          {m.recurring
            ? ` je ${m.intervalCount} ${m.interval === "year" ? "Jahr(e)" : "Monat(e)"}`
            : " einmalig"}
        </p>
        <p>Laufzeit: {m.termMonths} Monate</p>
        {m.periodEnd && (
          <p>
            Aktuelle Beitragsperiode bis:{" "}
            {m.periodEnd.toLocaleDateString("de-DE")}
          </p>
        )}
        {m.cancelAtPeriodEnd && (
          <p>Der wiederkehrende Einzug endet zum Periodenende.</p>
        )}
        <p>Verlängerung: {m.renewalInfo}</p>
        <p>Beendigung: {m.cancellationInfo}</p>
        <details>
          <summary>Deine bestätigten Mitgliedschaftsbedingungen</summary>
          <p className="whitespace-pre-line">{m.terms}</p>
        </details>
        <Link href={`/bestellung/${token}`} className="text-link">
          Bestellung & Zahlungsbestätigung →
        </Link>
      </section>
      {m.invoices.length > 0 && (
        <section className="manage-panel">
          <h2>Beitragszahlungen</h2>
          {m.invoices.map((i) => (
            <div className="summary-row" key={i.id}>
              <span>
                {i.paidAt?.toLocaleDateString("de-DE") ||
                  i.createdAt.toLocaleDateString("de-DE")}{" "}
                · {billingLabel(i.status)}
              </span>
              <span>
                <Price amount={i.amount} />
                {i.refunded > 0 && (
                  <>
                    {" "}
                    · Erstattet: <Price amount={i.refunded} />
                  </>
                )}
              </span>
            </div>
          ))}
        </section>
      )}
      {m.admission !== "ENDED" && (
        <section className="manage-panel">
          <h2>Beendigung anfragen</h2>
          {m.cancellationRequestedAt ? (
            <p>
              Deine Anfrage vom{" "}
              {m.cancellationRequestedAt.toLocaleDateString("de-DE")} wird nach
              den bestätigten Bedingungen bearbeitet.
            </p>
          ) : (
            <ActionForm
              action={requestCancellation}
              fields={{ token }}
              label="Beendigung anfragen"
            >
              <p>{m.cancellationInfo}</p>
              <label className="choice-label">
                <input name="confirm" type="checkbox" required />
                Ich möchte die Beendigung nach den geltenden Bedingungen
                anfragen.
              </label>
            </ActionForm>
          )}
        </section>
      )}
    </div>
  );
}
