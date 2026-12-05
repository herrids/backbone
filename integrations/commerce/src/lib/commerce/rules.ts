import type { CatalogProduct, CartLine, ShopSettings } from "./types";
export class ShopError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export const formatMoney = (amount: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
    amount / 100,
  );
export function aggregateLines(lines: CartLine[]): CartLine[] {
  const quantities = new Map<string, number>();
  for (const l of lines) {
    const qty = (quantities.get(l.variantId) || 0) + l.quantity;
    if (qty > 20 || qty < 1 || !Number.isInteger(qty))
      throw new ShopError("Maximal 20 Stück je Variante bestellen.");
    quantities.set(l.variantId, qty);
  }
  return [...quantities]
    .map(([variantId, quantity]) => ({ variantId, quantity }))
    .sort((a, b) => a.variantId.localeCompare(b.variantId));
}
export function validateBasket(
  products: CatalogProduct[],
  lines: CartLine[],
  settings: ShopSettings,
  testMode: boolean,
) {
  const items = aggregateLines(lines).map((line) => {
    const product = products.find((p) =>
      p.variants.some((v) => v.id === line.variantId && v.active),
    );
    const variant = product?.variants.find((v) => v.id === line.variantId);
    if (!product || !variant || product.status !== "ACTIVE")
      throw new ShopError(
        "Ein Angebot ist nicht mehr verfügbar. Bitte den Warenkorb aktualisieren.",
      );
    if (product.demo && !(testMode && settings.allowDemoCheckout))
      throw new ShopError(
        "Beispielprodukte sind nicht zum Verkauf freigegeben.",
      );
    if (product.taxRateBps === null || !product.taxLabel)
      throw new ShopError(
        `Die Preis- und Steuerangaben für ${product.name} sind noch nicht vollständig.`,
      );
    if ((variant.price ?? product.price) <= 0)
      throw new ShopError(
        "Der Beitrag oder Preis wurde noch nicht festgelegt.",
      );
    if (product.kind === "DIGITAL")
      throw new ShopError(
        "Digitale Downloads sind noch nicht freigegeben. Bitte den Support kontaktieren.",
      );
    if (product.trackStock && variant.stock - variant.reserved < line.quantity)
      throw new ShopError(
        `${product.name}: Die gewünschte Menge ist nicht mehr verfügbar.`,
        409,
      );
    return {
      product,
      variant,
      quantity: line.quantity,
      unitPrice: variant.price ?? product.price,
    };
  });
  const memberships = items.filter((i) => i.product.kind === "MEMBERSHIP");
  if (
    memberships.length &&
    (items.length !== 1 || memberships[0].quantity !== 1)
  )
    throw new ShopError(
      "Eine Fördermitgliedschaft bitte einzeln über die Mitgliedschaftsseite abschließen.",
    );
  const member = memberships[0]?.product;
  if (
    member &&
    (!member.membershipTerms ||
      !member.renewalInfo ||
      !member.cancellationInfo ||
      !member.termMonths)
  )
    throw new ShopError(
      "Die Mitgliedschaftsbedingungen sind noch nicht vollständig hinterlegt.",
    );
  if (
    items.some((i) => i.product.containsAlcohol) &&
    (!settings.ageVerificationReady ||
      items.some((i) => i.product.containsAlcohol && !i.product.minimumAge))
  )
    throw new ShopError(
      "Der Verkauf alkoholhaltiger Produkte ist noch nicht freigeschaltet.",
    );
  return items;
}
export function includedTax(gross: number, bps: number) {
  return Math.round((gross * bps) / (10000 + bps));
}
export function contributionPeriod(start: Date, months: number) {
  const end = new Date(start);
  const day = end.getUTCDate();
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() + months);
  const last = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0),
  ).getUTCDate();
  end.setUTCDate(Math.min(day, last));
  return end;
}
