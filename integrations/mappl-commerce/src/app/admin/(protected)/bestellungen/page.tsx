import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { toViewOrder } from "@/lib/server/admin-data";
import { OrdersView } from "@/components/management/orders-view";
export default async function Orders({
  searchParams,
}: {
  searchParams: Promise<{ seite?: string }>;
}) {
  await requireAdmin();
  const page = Math.floor(
    Math.max(1, Math.min(10000, Number((await searchParams).seite) || 1)),
  );
  const [orders, count] = await Promise.all([
    db().order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * 50,
      take: 50,
    }),
    db().order.count(),
  ]);
  return (
    <>
      <header className="manage-heading">
        <p className="eyebrow">Vom Einkauf bis zum Paket</p>
        <h1>Bestellungen</h1>
        <p>Aktuelle Zahlungen, Versand und Bestellhistorie.</p>
      </header>
      <OrdersView orders={orders.map(toViewOrder)} />
      <nav className="manage-pagination" aria-label="Bestellseiten">
        {page > 1 && (
          <Link href={`/admin/bestellungen?seite=${page - 1}`}>← Zurück</Link>
        )}
        <span>
          Seite {page} · {count} Bestellungen
        </span>
        {page * 50 < count && (
          <Link href={`/admin/bestellungen?seite=${page + 1}`}>Weiter →</Link>
        )}
      </nav>
    </>
  );
}
