import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import {
  updateMembership,
  refundContribution,
} from "@/lib/server/admin-actions";
import { ActionForm } from "@/components/management/action-form";
import { Price } from "@/components/shop/price";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export default async function MemberDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const m = await db().membership.findUnique({
    where: { id: (await params).id },
    include: {
      invoices: { orderBy: { createdAt: "desc" }, take: 100 },
      order: true,
    },
  });
  if (!m) notFound();
  return (
    <>
      <header className="manage-heading">
        <Link href="/admin/mitglieder" className="text-link">
          ← Alle Mitgliedschaften
        </Link>
        <h1>{m.name}</h1>
        <p>
          {m.email} · Antrag vom {m.createdAt.toLocaleDateString("de-DE")}
        </p>
      </header>
      <div className="manage-dashboard-grid">
        <section className="manage-panel">
          <h2>Persönliche Daten</h2>
          <p>
            {m.name}
            <br />
            {m.email}
            {m.phone && (
              <>
                <br />
                {m.phone}
              </>
            )}
            {m.birthDate && (
              <>
                <br />
                Geburtsdatum: {m.birthDate}
              </>
            )}
          </p>
          <Link href={`/admin/bestellungen/${m.orderId}`} className="text-link">
            Bestellung {m.order.number} öffnen →
          </Link>
          <p>Zahlungsstatus: {m.billingStatus}</p>
          <p>
            Beitrag: <Price amount={m.contribution} />
            {m.recurring
              ? ` je ${m.intervalCount} ${m.interval === "year" ? "Jahr(e)" : "Monat(e)"}`
              : " einmalig"}
          </p>
          <p>Vereinbarte Laufzeit: {m.termMonths} Monate</p>
          <p>
            Aktuelle Beitragsperiode:{" "}
            {m.periodStart?.toLocaleDateString("de-DE") || "–"} bis{" "}
            {m.periodEnd?.toLocaleDateString("de-DE") || "–"}
          </p>
          {m.cancelAtPeriodEnd && (
            <p className="club-notice">
              Der wiederkehrende Einzug endet zum Periodenende. Die
              Mitgliedschaft wird separat verwaltet.
            </p>
          )}
          {m.cancellationRequestedAt && (
            <p className="club-notice">
              Beendigung angefragt am{" "}
              {m.cancellationRequestedAt.toLocaleDateString("de-DE")}. Bitte
              nach den bestätigten Bedingungen bearbeiten.
            </p>
          )}
        </section>
        <section className="manage-panel">
          <h2>Bestätigte Bedingungen</h2>
          <details>
            <summary>Mitgliedschaftsbedingungen</summary>
            <p className="whitespace-pre-line">{m.terms}</p>
          </details>
          <p>Verlängerung: {m.renewalInfo}</p>
          <p>Beendigung: {m.cancellationInfo}</p>
          <p>
            Aufnahme:{" "}
            {m.admissionPolicy === "manual"
              ? "Separater Aufnahmeentscheid"
              : "Gemäß Bedingungen automatisch nach Zahlung"}
          </p>
        </section>
      </div>
      <section className="manage-panel">
        <h2>Aufnahme & Beendigung bearbeiten</h2>
        <ActionForm action={updateMembership} fields={{ id: m.id }}>
          <div className="form-two">
            <div className="form-field">
              <Label htmlFor="admission">Aufnahmestatus</Label>
              <select
                id="admission"
                name="admission"
                defaultValue={m.admission}
              >
                <option value="APPLIED">Antrag offen</option>
                <option value="APPROVED">Aufgenommen</option>
                <option value="REJECTED">Abgelehnt</option>
                <option value="ENDED">Beendet</option>
              </select>
            </div>
            <div className="form-field">
              <Label htmlFor="ended-at">Wirksames Beendigungsdatum</Label>
              <Input
                id="ended-at"
                name="endedAt"
                type="date"
                defaultValue={m.endedAt?.toISOString().slice(0, 10)}
              />
            </div>
          </div>
          <div className="form-field">
            <Label htmlFor="notes">Interne Notizen</Label>
            <textarea id="notes" name="notes" rows={4} defaultValue={m.notes} />
          </div>
          {m.recurring && m.stripeSubscriptionId && !m.cancelAtPeriodEnd && (
            <label className="choice-label">
              <input type="checkbox" name="stopRecurring" />
              Wiederkehrende Zahlung bei Stripe zum Periodenende stoppen (gemäß
              bestätigten Bedingungen).
            </label>
          )}
          <p>
            Eine Ablehnung oder Beendigung erstattet keine Zahlung automatisch.
            Erstattungen bitte separat über die Bestellung bearbeiten.
          </p>
        </ActionForm>
      </section>
      <section className="manage-panel">
        <h2>Beitragszahlungen</h2>
        <p>
          Erstzahlung: {m.order.payment} · <Price amount={m.order.total} />
        </p>
        {m.invoices.map((i) => (
          <div className="summary-row" key={i.id}>
            <span>
              {i.paidAt?.toLocaleDateString("de-DE") ||
                i.createdAt.toLocaleDateString("de-DE")}{" "}
              · {i.status}
              <small>{i.stripeInvoiceId}</small>
            </span>
            <div>
              <Price amount={i.amount} />
              {i.refunded > 0 && (
                <p>
                  Erstattet: <Price amount={i.refunded} />
                </p>
              )}
              {i.stripePaymentIntentId && i.amount > i.refunded && (
                <ActionForm
                  action={refundContribution}
                  fields={{ contributionId: i.id }}
                  label="Restbetrag erstatten"
                  destructive
                >
                  <label className="choice-label">
                    <input type="checkbox" name="confirm" required />
                    Erstattung bestätigen
                  </label>
                </ActionForm>
              )}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
