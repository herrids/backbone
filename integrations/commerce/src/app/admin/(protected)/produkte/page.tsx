import Link from "next/link";
import Image from "next/image";
import { Plus, ArrowUpRight } from "lucide-react";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { Price } from "@/components/shop/price";
import { Badge } from "@/components/ui/badge";
import { InventoryView } from "@/components/management/inventory-view";
export default async function Products({
  searchParams,
}: {
  searchParams: Promise<{ geloescht?: string }>;
}) {
  await requireAdmin();
  const products = await db().product.findMany({
    include: { variants: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <header className="manage-heading manage-heading-row">
        <div>
          <p className="eyebrow">Kleines Sortiment. Gut gepflegt.</p>
          <h1>Produkte & Bestand</h1>
        </div>
        <Link className="primary-link" href="/admin/produkte/neu">
          <Plus size={17} />
          Produkt anlegen
        </Link>
      </header>
      {(await searchParams).geloescht === "1" && (
        <p className="form-success" role="status">
          Produkt gelöscht.
        </p>
      )}
      <section className="manage-panel">
        <div className="manage-product-list">
          {products.map((p) => (
            <Link href={`/admin/produkte/${p.id}`} key={p.id}>
              <Image
                src={p.imageUrls[0]}
                alt={p.imageAlt}
                width={68}
                height={68}
              />
              <div>
                <strong>{p.name}</strong>
                <p>
                  {p.kind === "MEMBERSHIP" ? "Fördermitgliedschaft" : "Produkt"}{" "}
                  · {p.variants.filter((v) => v.active).length} Varianten
                  {p.demo && " · Beispieldaten"}
                </p>
              </div>
              <Price amount={p.price} />
              <Badge variant="outline">
                {p.status === "ACTIVE"
                  ? "Veröffentlicht"
                  : p.status === "DRAFT"
                    ? "Entwurf"
                    : "Archiviert"}
              </Badge>
              <ArrowUpRight size={17} />
            </Link>
          ))}
          {!products.length && <p>Noch keine Produkte angelegt.</p>}
        </div>
      </section>
      <InventoryView
        items={products
          .filter((p) => p.trackStock && p.status !== "ARCHIVED")
          .flatMap((p) =>
            p.variants
              .filter((v) => v.active)
              .map((v) => ({
                id: v.id,
                name: p.name,
                variant: v.name,
                sku: v.sku,
                stock: v.stock,
                reserved: v.reserved,
                lowStockThreshold: p.lowStockThreshold,
              })),
          )}
      />
    </>
  );
}
