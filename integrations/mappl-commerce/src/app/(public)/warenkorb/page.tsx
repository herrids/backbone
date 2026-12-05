import type { Metadata } from "next";
import { CartView } from "@/components/storefront/cart-view";
import { getSettings } from "@/lib/server/data";
export const metadata: Metadata = {
  title: "Warenkorb",
  robots: { index: false, follow: false },
};
export default async function Cart() {
  return (
    <div className="club-container club-page">
      <header className="club-page-heading">
        <p className="eyebrow">Deine Auswahl von Mapplwein</p>
        <h1>Dein Warenkorb.</h1>
      </header>
      <CartView settings={await getSettings()} />
    </div>
  );
}
