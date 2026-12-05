import Link from "next/link";
import {
  ArrowUpRight,
  Package,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react";
import { requireAdmin } from "@/lib/server/auth";
import { hasBlobCredentials } from "@/lib/server/blob";
import { db } from "@/lib/server/db";
import { getSettings } from "@/lib/server/data";
import { StatCard } from "@/components/admin/stat-card";
import { Price } from "@/components/shop/price";
import { ActionForm } from "@/components/management/action-form";
import { retryEmails } from "@/lib/server/admin-actions";
export default async function Dashboard() {
  await requireAdmin();
  const [
    count,
    revenue,
    open,
    applications,
    variants,
    mail,
    settings,
    renewals,
  ] = await Promise.all([
    db().order.count(),
    db().order.aggregate({
      where: { payment: { in: ["PAID", "PARTIALLY_REFUNDED", "REFUNDED"] } },
      _sum: { total: true, refunded: true },
    }),
    db().order.count({
      where: {
        payment: { in: ["PAID", "PARTIALLY_REFUNDED"] },
        fulfillment: "OPEN",
      },
    }),
    db().membership.count({
      where: { admission: "APPLIED", billingStatus: "PAID" },
    }),
    db().variant.findMany({
      where: {
        active: true,
        product: { trackStock: true, status: "ACTIVE" },
      },
      include: { product: true },
    }),
    db().outboxEmail.count({ where: { sentAt: null } }),
    getSettings(),
    db().contributionPayment.aggregate({
      where: { isInitial: false },
      _sum: { amount: true, refunded: true },
    }),
  ]);
  const low = variants.filter(
    (v) => v.stock - v.reserved <= v.product.lowStockThreshold,
  );
  const services = [
    { label: "PostgreSQL", ready: !!process.env.DATABASE_URL },
    {
      label: "Stripe",
      ready:
        !!process.env.STRIPE_SECRET_KEY && !!process.env.STRIPE_WEBHOOK_SECRET,
    },
    {
      label: "E-Mail",
      ready: !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM,
    },
    { label: "Bildspeicher", ready: await hasBlobCredentials() },
    {
      label: "Bestellzugang",
      ready: (process.env.ORDER_ACCESS_SECRET?.length || 0) >= 32,
    },
  ];
  return (
    <>
      <header className="manage-heading">
        <p className="eyebrow">Mappl Streuobst e.V. im Überblick</p>
        <h1>Schön, dass du da bist.</h1>
        <p>Ein kleiner Shop. Alles Wichtige im Blick.</p>
      </header>
      <div className="admin-stats">
        <StatCard
          label="Bestellungen"
          value={count}
          note="Alle angelegten Bestellungen"
          icon={<ShoppingBag size={17} />}
        />
        <StatCard
          label="Zahlungseingänge"
          value={
            <Price
              amount={
                (revenue._sum.total || 0) -
                (revenue._sum.refunded || 0) +
                (renewals._sum.amount || 0) -
                (renewals._sum.refunded || 0)
              }
            />
          }
          note="Inkl. Beiträge, abzüglich Erstattungen · kein Steuerbericht"
          icon={<Wallet size={17} />}
        />
        <StatCard
          label="Offene Bestellungen"
          value={open}
          note="Bezahlt, noch nicht versendet"
          icon={<Package size={17} />}
        />
        <StatCard
          label="Neue Anträge"
          value={applications}
          note="Bezahlt, Aufnahme noch offen"
          icon={<Users size={17} />}
        />
      </div>
      <div className="manage-dashboard-grid">
        <section className="manage-panel">
          <h2>Als Nächstes</h2>
          <Link className="manage-dashboard-link" href="/admin/bestellungen">
            <span>{open} Bestellungen bearbeiten</span>
            <ArrowUpRight size={18} />
          </Link>
          <Link className="manage-dashboard-link" href="/admin/mitglieder">
            <span>{applications} Mitgliedschaftsanträge prüfen</span>
            <ArrowUpRight size={18} />
          </Link>
          <Link className="manage-dashboard-link" href="/admin/produkte">
            <span>{low.length} Varianten mit niedrigem Bestand</span>
            <ArrowUpRight size={18} />
          </Link>
          {low.slice(0, 5).map((v) => (
            <p key={v.id}>
              {v.product.name} · {v.name}: {v.stock - v.reserved} verfügbar
            </p>
          ))}
        </section>
        <section className="manage-panel">
          <h2>Einrichtung & Betrieb</h2>
          {services.map((s) => (
            <div key={s.label} className="summary-row">
              <span>{s.label}</span>
              <span
                className={s.ready ? "form-success" : "text-muted-foreground"}
              >
                {s.ready ? "Konfiguriert" : "Fehlt"}
              </span>
            </div>
          ))}
          <p className="club-notice">
            Checkout:{" "}
            {settings.shopEnabled
              ? "Freigeschaltet; weitere Prüfungen erfolgen beim Start."
              : "Gesperrt, bis die Einrichtung abgeschlossen ist."}
          </p>
          <p>{mail} E-Mails warten auf Versand.</p>
          <ActionForm
            action={retryEmails}
            label="E-Mail-Versand erneut versuchen"
          />
        </section>
      </div>
    </>
  );
}
