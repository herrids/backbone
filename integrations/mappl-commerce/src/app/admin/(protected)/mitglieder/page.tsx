import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { Price } from "@/components/shop/price";
const admissions: Record<string, string> = {
  APPLIED: "Antrag offen",
  APPROVED: "Aufgenommen",
  REJECTED: "Abgelehnt",
  ENDED: "Beendet",
};
export default async function Members({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; seite?: string }>;
}) {
  await requireAdmin();
  const query = await searchParams;
  const status = Object.keys(admissions).includes(query.status || "")
    ? (query.status as "APPLIED" | "APPROVED" | "REJECTED" | "ENDED")
    : undefined;
  const page = Math.floor(
    Math.max(1, Math.min(10000, Number(query.seite) || 1)),
  );
  const members = await db().membership.findMany({
    where: status ? { admission: status } : {},
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * 50,
    take: 51,
  });
  return (
    <>
      <header className="manage-heading">
        <p className="eyebrow">Cider Social Club · Mappl Streuobst e.V.</p>
        <h1>Mitgliedschaften</h1>
        <p>Anträge, Aufnahme und Beiträge getrennt im Blick.</p>
      </header>
      <nav className="manage-tabs" aria-label="Mitgliedschaftsstatus">
        <Link
          href="/admin/mitglieder"
          aria-current={!status ? "page" : undefined}
        >
          Alle
        </Link>
        {Object.entries(admissions).map(([key, name]) => (
          <Link
            key={key}
            href={`/admin/mitglieder?status=${key}`}
            aria-current={status === key ? "page" : undefined}
          >
            {name}
          </Link>
        ))}
      </nav>
      <div className="manage-panel admin-table-scroll">
        <table className="admin-table">
          <caption className="sr-only">
            Mitgliedschaftsanträge und Mitglieder
          </caption>
          <thead>
            <tr>
              <th>Name</th>
              <th>Aufnahme</th>
              <th>Beitrag</th>
              <th>Zahlung</th>
              <th>Beitragsperiode bis</th>
              <th>Antrag</th>
            </tr>
          </thead>
          <tbody>
            {members.slice(0, 50).map((m) => (
              <tr key={m.id}>
                <td>
                  <strong>{m.name}</strong>
                  <span>{m.email}</span>
                  {m.cancellationRequestedAt && (
                    <span className="form-error">Beendigung angefragt</span>
                  )}
                </td>
                <td>{admissions[m.admission]}</td>
                <td>
                  <Price amount={m.contribution} />
                </td>
                <td>{m.billingStatus}</td>
                <td>
                  {m.periodEnd?.toLocaleDateString("de-DE") || "Noch offen"}
                </td>
                <td>
                  <Link
                    className="text-link"
                    href={`/admin/mitglieder/${m.id}`}
                  >
                    Öffnen →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!members.length && (
          <div className="club-empty">
            <p>Keine Anträge mit diesem Status.</p>
          </div>
        )}
      </div>
      <nav className="manage-pagination" aria-label="Mitgliedschaftsseiten">
        {page > 1 && (
          <Link
            href={`/admin/mitglieder?seite=${page - 1}&status=${status || ""}`}
          >
            ← Zurück
          </Link>
        )}
        <span>Seite {page}</span>
        {members.length > 50 && (
          <Link
            href={`/admin/mitglieder?seite=${page + 1}&status=${status || ""}`}
          >
            Weiter →
          </Link>
        )}
      </nav>
    </>
  );
}
