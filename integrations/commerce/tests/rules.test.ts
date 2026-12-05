import { test } from "node:test";
import assert from "node:assert/strict";
import {
  aggregateLines,
  contributionPeriod,
  includedTax,
  validateBasket,
} from "../src/lib/commerce/rules";
import { checkoutSchema, productSchema } from "../src/lib/commerce/validation";
import {
  defaultSettings,
  demoMembership,
  demoProducts,
} from "../src/lib/commerce/defaults";
const product = {
  ...demoProducts[0],
  demo: false,
  taxRateBps: 1900,
  taxLabel: "Test: inkl. 19 % USt.",
};
test("duplicate variants are aggregated before the stock check", () => {
  assert.deepEqual(
    aggregateLines([
      { variantId: "b", quantity: 2 },
      { variantId: "a", quantity: 1 },
      { variantId: "b", quantity: 3 },
    ]),
    [
      { variantId: "a", quantity: 1 },
      { variantId: "b", quantity: 5 },
    ],
  );
  assert.throws(() =>
    aggregateLines([
      { variantId: "a", quantity: 11 },
      { variantId: "a", quantity: 10 },
    ]),
  );
});
test("demo offers cannot be bought with live keys, even with test permission", () => {
  const p = { ...product, demo: true };
  const lines = [{ variantId: p.variants[0].id, quantity: 1 }];
  assert.throws(() =>
    validateBasket(
      [p],
      lines,
      { ...defaultSettings, allowDemoCheckout: true },
      false,
    ),
  );
  assert.equal(
    validateBasket(
      [p],
      lines,
      { ...defaultSettings, allowDemoCheckout: true },
      true,
    ).length,
    1,
  );
});
test("membership and merchandise cannot share a checkout", () => {
  const member = {
    ...demoMembership,
    demo: false,
    price: 3600,
    taxRateBps: 0,
    taxLabel: "Test contribution",
    termMonths: 12,
    membershipTerms: "Test",
    renewalInfo: "Test",
    cancellationInfo: "Test",
  };
  assert.throws(() =>
    validateBasket(
      [product, member],
      [
        { variantId: product.variants[0].id, quantity: 1 },
        { variantId: member.variants[0].id, quantity: 1 },
      ],
      defaultSettings,
      true,
    ),
  );
  assert.throws(() =>
    validateBasket(
      [member],
      [{ variantId: member.variants[0].id, quantity: 2 }],
      defaultSettings,
      true,
    ),
  );
});
test("missing tax classification, overselling and unconfigured alcohol sales are blocked", () => {
  const line = [{ variantId: product.variants[0].id, quantity: 1 }];
  assert.throws(() =>
    validateBasket(
      [{ ...product, taxRateBps: null }],
      line,
      defaultSettings,
      true,
    ),
  );
  assert.throws(() =>
    validateBasket(
      [product],
      [{ ...line[0], quantity: 13 }],
      defaultSettings,
      true,
    ),
  );
  assert.throws(() =>
    validateBasket(
      [{ ...product, containsAlcohol: true }],
      line,
      defaultSettings,
      true,
    ),
  );
});
test("totals use integer cents and inclusive tax", () => {
  assert.equal(includedTax(11900, 1900), 1900);
  assert.equal(includedTax(1000, 0), 0);
  assert.equal(includedTax(2900, 1900), 463);
});
test("membership term handles leap years and month boundaries", () => {
  assert.equal(
    contributionPeriod(new Date("2024-02-29T12:00:00Z"), 12).toISOString(),
    "2025-02-28T12:00:00.000Z",
  );
  assert.equal(
    contributionPeriod(new Date("2026-01-31T12:00:00Z"), 1).toISOString(),
    "2026-02-28T12:00:00.000Z",
  );
});
test("checkout validates consent, Germany-only addresses, integer quantities", () => {
  const input = {
    checkoutKey: crypto.randomUUID(),
    lines: [{ variantId: "x", quantity: 1 }],
    email: "test@example.test",
    billingAddress: {
      name: "Test Name",
      street: "Teststraße 1",
      postalCode: "12345",
      city: "Testort",
      country: "DE",
    },
    deliveryMethod: "shipping",
    consent: true,
  };
  assert.equal(checkoutSchema.safeParse(input).success, true);
  assert.equal(
    checkoutSchema.safeParse({ ...input, consent: false }).success,
    false,
  );
  assert.equal(
    checkoutSchema.safeParse({
      ...input,
      billingAddress: { ...input.billingAddress, country: "US" },
    }).success,
    false,
  );
  assert.equal(
    checkoutSchema.safeParse({
      ...input,
      lines: [{ variantId: "x", quantity: 1.5 }],
    }).success,
    false,
  );
});
test("public product activation requires tax facts and membership conditions", () => {
  const p = {
    ...product,
    imageUrls: ["/images/beispiel.png"],
    imageAlt: "Beispiel für ein Produktbild",
    variants: product.variants.map((v) => ({ ...v })),
  };
  assert.equal(productSchema.safeParse(p).success, true);
  assert.equal(
    productSchema.safeParse({ ...p, taxRateBps: null }).success,
    false,
  );
  assert.equal(
    productSchema.safeParse({
      ...p,
      kind: "MEMBERSHIP",
      trackStock: false,
      membershipTerms: "",
    }).success,
    false,
  );
});
