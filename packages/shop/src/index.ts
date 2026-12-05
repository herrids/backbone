import type { SiteModule } from "@site-backbone/core";

interface CatalogItem {
  id: string;
  name: string;
  priceInCents: number;
  currency: string;
}

export type CatalogProduct = CatalogItem & (
  | { kind: "physical"; inStock: boolean }
  | { kind: "subscription" | "membership"; interval: "once" | "month" | "year" }
);

/** Implement against the website's authoritative catalog on the server. */
export interface ShopBackend {
  listPublishedProducts(): Promise<readonly CatalogProduct[]>;
}

export function shopModule(backend: ShopBackend): SiteModule<ShopBackend> {
  return { id: "shop", label: "Shop", backend };
}

export function productPrice(product: CatalogProduct, locale: string): string {
  const amount = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: product.currency,
  }).format(product.priceInCents / 100);
  if (product.kind === "physical" || product.interval === "once") return amount;

  const period = new Intl.DisplayNames(locale, { type: "dateTimeField" }).of(product.interval);
  return `${amount} / ${period}`;
}
