import type { Metadata } from "next";
import {
  CatalogGrid,
  MembershipTile,
} from "@/components/storefront/catalog-grid";
import { getProducts } from "@/lib/server/data";

export const metadata: Metadata = {
  title: "Shop",
  description: "Produkte und verfügbare Mitgliedschaften entdecken.",
};

export default async function Shop() {
  const products = await getProducts();
  const physical = products.filter((product) => product.kind !== "MEMBERSHIP");
  const membership = products.find((product) => product.kind === "MEMBERSHIP");
  return (
    <div className="club-container club-page">
      <header className="club-page-heading">
        <h1>Shop</h1>
      </header>
      {physical.length > 0 ? (
        <CatalogGrid products={physical} />
      ) : (
        <p className="club-empty">
          Unsere ersten Produkte sind in Vorbereitung.
        </p>
      )}
      {membership && <MembershipTile product={membership} />}
    </div>
  );
}
