import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutForm } from "@/components/storefront/checkout-form";
import { getProducts, getSettings } from "@/lib/server/data";
export const metadata: Metadata = {
  title: "Kasse",
  robots: { index: false, follow: false },
};
export default async function Checkout({
  searchParams,
}: {
  searchParams: Promise<{ mitgliedschaft?: string; abgebrochen?: string }>;
}) {
  const search = await searchParams;
  const products = await getProducts();
  const membership = search.mitgliedschaft
    ? products.find(
        (p) => p.id === search.mitgliedschaft && p.kind === "MEMBERSHIP",
      )
    : undefined;
  if (search.mitgliedschaft && !membership) notFound();
  return (
    <div className="club-container club-page">
      <header className="club-page-heading">
        <p className="eyebrow">
          {membership ? "Dein Antrag" : "Deine Bestellung"}
        </p>
        <h1>
          {membership ? "Gut, dass du dabei bist." : "Der letzte Schritt."}
        </h1>
      </header>
      <CheckoutForm
        settings={await getSettings()}
        membership={membership}
        cancelled={!!search.abgebrochen}
      />
    </div>
  );
}
