import type { Metadata } from "next";
import {
  CatalogGrid,
  MembershipTile,
} from "@/components/storefront/catalog-grid";
import { getProducts } from "@/lib/server/data";
export const metadata: Metadata = {
  title: "Shop",
  description:
    "Entdecke die ersten Merch-Entwürfe von Mapplwein aus Bad Camberg und die Fördermitgliedschaft bei Mappl Streuobst e.V. im Cider Social Club.",
};
export default async function Shop() {
  const products = await getProducts();
  const physical = products.filter((p) => p.kind !== "MEMBERSHIP");
  return (
    <div className="club-container club-page">
      <header className="club-page-heading">
        <p className="eyebrow">
          <span className="brand-dot" />
          Der Mapplwein-Shop
        </p>
        <h1>
          Von der Wiese.
          <br />
          <em>Für deinen Alltag.</em>
        </h1>
        <p>
          Mapplwein zum Anziehen und Mitnehmen: Hier zeigen wir erste
          Merch-Entwürfe. Im Cider Social Club kannst du außerdem die
          Streuobstarbeit von Mappl Streuobst e.V. unterstützen.
        </p>
      </header>
      {physical.length > 0 ? (
        <CatalogGrid products={physical} />
      ) : (
        <div className="club-empty">
          <h2>Hier wächst was.</h2>
          <p>Unsere ersten Produkte sind in Vorbereitung.</p>
        </div>
      )}
      <MembershipTile product={products.find((p) => p.kind === "MEMBERSHIP")} />
    </div>
  );
}
