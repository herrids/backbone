import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type Stripe from "stripe";
import { db, transaction } from "../../src/lib/server/db";
import {
  handleStripeEvent,
  releasePending,
  settleSession,
} from "../../src/lib/server/payments";
import { stripe } from "../../src/lib/server/stripe";
const url = process.env.TEST_DATABASE_URL;
if (!url || !new URL(url).pathname.endsWith("_test"))
  throw new Error(
    "TEST_DATABASE_URL must point to an isolated database ending in _test.",
  );
process.env.DATABASE_URL = url;
process.env.ORDER_ACCESS_SECRET =
  "integration-only-order-secret-at-least-32-characters";
process.env.STRIPE_SECRET_KEY = "sk_test_integration_mock";
const prefix = `test-${randomUUID()}`;
const orders: string[] = [];
const events: string[] = [];
let productId: string;
let variantId: string;
before(async () => {
  const p = await db().product.create({
    data: {
      slug: prefix,
      name: "Integration fixture",
      description: "Test only",
      price: 1190,
      imageUrls: ["/images/wiesen-shirt.svg"],
      taxRateBps: 1900,
      taxLabel: "Test tax",
      variants: { create: { name: "M", sku: prefix, stock: 1 } },
    },
    include: { variants: true },
  });
  productId = p.id;
  variantId = p.variants[0].id;
});
after(async () => {
  await db().stripeEvent.deleteMany({ where: { id: { in: events } } });
  await db().outboxEmail.deleteMany({ where: { key: { contains: prefix } } });
  await db().contributionPayment.deleteMany({
    where: { membership: { orderId: { in: orders } } },
  });
  await db().membership.deleteMany({ where: { orderId: { in: orders } } });
  await db().order.deleteMany({ where: { id: { in: orders } } });
  await db().variant.deleteMany({ where: { productId } });
  await db().product.delete({ where: { id: productId } });
  await db().$disconnect();
});
async function makeOrder(membership?: "manual" | "automatic") {
  const id = `${prefix}-${orders.length}`;
  orders.push(id);
  return db().order.create({
    data: {
      id,
      number: id,
      checkoutKey: randomUUID(),
      requestHash: "test",
      email: "test@example.test",
      name: "Test",
      billingAddress: {},
      deliveryMethod: membership ? "none" : "shipping",
      subtotal: 1190,
      shipping: 0,
      total: 1190,
      tax: 190,
      stripeParams: {},
      checkoutExpiresAt: new Date(Date.now() + 3600000),
      termsSnapshot: {},
      consentAt: new Date(),
      items: {
        create: {
          productId,
          variantId,
          name: "Original price snapshot",
          variantName: "M",
          kind: membership ? "MEMBERSHIP" : "PHYSICAL",
          quantity: 1,
          unitPrice: 1190,
          taxRateBps: 1900,
          taxLabel: "Test tax",
          image: "/images/wiesen-shirt.svg",
          trackStock: !membership,
        },
      },
      ...(membership
        ? {
            membership: {
              create: {
                productId,
                name: "Test",
                email: "test@example.test",
                contribution: 1190,
                recurring: false,
                interval: "year",
                intervalCount: 1,
                termMonths: 12,
                terms: "Test terms",
                renewalInfo: "Test renewal",
                cancellationInfo: "Test end",
                admissionPolicy: membership,
              },
            },
          }
        : {}),
    },
  });
}
function session(id: string, paid = true): Stripe.Checkout.Session {
  return {
    id: `cs_${id}`,
    metadata: { orderId: id },
    currency: "eur",
    amount_total: 1190,
    payment_status: paid ? "paid" : "unpaid",
    payment_intent: `pi_${id}`,
    customer: null,
    subscription: null,
    status: paid ? "complete" : "expired",
  } as unknown as Stripe.Checkout.Session;
}
test("two concurrent reservations cannot both buy the last unit", async () => {
  const reserve = () =>
    transaction(
      (tx) =>
        tx.$executeRaw`UPDATE "Variant" SET "reserved" = "reserved" + 1 WHERE "id" = ${variantId} AND "stock" - "reserved" >= 1`,
    );
  const result = await Promise.all([reserve(), reserve()]);
  assert.equal(
    result.reduce((a, b) => a + b, 0),
    1,
  );
  const v = await db().variant.findUniqueOrThrow({ where: { id: variantId } });
  assert.equal(v.reserved, 1);
});
test("payment is idempotent across duplicate AND distinct Stripe event IDs", async () => {
  const o = await makeOrder();
  const remote = session(o.id);
  const api = stripe();
  api.checkout.sessions.retrieve = (async () =>
    remote) as unknown as typeof api.checkout.sessions.retrieve;
  const event = {
    id: `${prefix}-evt-1`,
    type: "checkout.session.completed",
    data: { object: remote },
  } as unknown as Stripe.Event;
  events.push(event.id);
  await handleStripeEvent(event);
  assert.deepEqual(await handleStripeEvent(event), { duplicate: true });
  const second = {
    ...event,
    id: `${prefix}-evt-2`,
    type: "checkout.session.async_payment_succeeded",
  } as Stripe.Event;
  events.push(second.id);
  await handleStripeEvent(second);
  const stored = await db().order.findUniqueOrThrow({
    where: { id: o.id },
    include: { items: true },
  });
  const stock = await db().variant.findUniqueOrThrow({
    where: { id: variantId },
  });
  assert.equal(stored.payment, "PAID");
  assert.equal(stock.stock, 0);
  assert.equal(stock.reserved, 0);
  assert.equal(stored.items[0].unitPrice, 1190);
  assert.equal(
    await db().outboxEmail.count({ where: { key: `${o.id}:paid` } }),
    1,
  );
});
test("expiration releases exactly once and cannot release a paid reservation", async () => {
  await db().variant.update({
    where: { id: variantId },
    data: { stock: 1, reserved: 1 },
  });
  const o = await makeOrder();
  await transaction((tx) => releasePending(tx, o.id));
  await transaction((tx) => releasePending(tx, o.id));
  const v = await db().variant.findUniqueOrThrow({ where: { id: variantId } });
  assert.equal(v.stock, 1);
  assert.equal(v.reserved, 0);
  const paid = orders[0];
  await transaction((tx) => releasePending(tx, paid));
  assert.equal(
    (await db().order.findUniqueOrThrow({ where: { id: paid } })).payment,
    "PAID",
  );
});
test("manual admission stays applied after payment; explicit automatic admission can approve", async () => {
  for (const policy of ["manual", "automatic"] as const) {
    const o = await makeOrder(policy);
    await transaction((tx) => settleSession(tx, session(o.id)));
    const m = await db().membership.findUniqueOrThrow({
      where: { orderId: o.id },
    });
    assert.equal(m.billingStatus, "PAID");
    assert.equal(m.admission, policy === "manual" ? "APPLIED" : "APPROVED");
    assert.ok(m.periodEnd);
  }
});
test("wrong totals roll back settlement and do not consume stock", async () => {
  await db().variant.update({
    where: { id: variantId },
    data: { stock: 1, reserved: 1 },
  });
  const o = await makeOrder();
  const remote = { ...session(o.id), amount_total: 1 };
  await assert.rejects(transaction((tx) => settleSession(tx, remote)));
  assert.equal(
    (await db().order.findUniqueOrThrow({ where: { id: o.id } })).payment,
    "PENDING",
  );
  assert.equal(
    (await db().variant.findUniqueOrThrow({ where: { id: variantId } }))
      .reserved,
    1,
  );
});

test("recurring invoices and refunds are idempotent without another club admission", async () => {
  const order = await makeOrder("manual");
  const subscriptionId = `${prefix}-subscription`;
  const paidSession = { ...session(order.id), subscription: subscriptionId };
  await transaction((tx) => settleSession(tx, paidSession));
  await db().membership.update({
    where: { orderId: order.id },
    data: { recurring: true },
  });
  const invoiceId = `${prefix}-renewal-invoice`;
  const paymentIntent = `${prefix}-renewal-payment`;
  const invoice = {
    id: invoiceId,
    currency: "eur",
    status: "paid",
    billing_reason: "subscription_cycle",
    amount_paid: 1190,
    amount_due: 1190,
    parent: { subscription_details: { subscription: subscriptionId } },
    status_transitions: { paid_at: 1800000000 },
    lines: { data: [{ period: { start: 1800000000, end: 1831536000 } }] },
  } as unknown as Stripe.Invoice;
  const sub = {
    id: subscriptionId,
    status: "active",
    metadata: { orderId: order.id },
    cancel_at_period_end: false,
    items: {
      data: [
        { current_period_start: 1800000000, current_period_end: 1831536000 },
      ],
    },
  } as unknown as Stripe.Subscription;
  const api = stripe();
  api.checkout.sessions.retrieve = (async () =>
    paidSession) as unknown as typeof api.checkout.sessions.retrieve;
  api.invoices.retrieve = (async () =>
    invoice) as unknown as typeof api.invoices.retrieve;
  api.subscriptions.retrieve = (async () =>
    sub) as unknown as typeof api.subscriptions.retrieve;
  api.invoicePayments.list = (async () => ({
    data: [
      {
        is_default: true,
        invoice: invoiceId,
        payment: { payment_intent: paymentIntent },
      },
    ],
  })) as unknown as typeof api.invoicePayments.list;
  const event = {
    id: `${prefix}-renewal-event`,
    type: "invoice.paid",
    data: { object: invoice },
  } as unknown as Stripe.Event;
  events.push(event.id);
  await handleStripeEvent(event);
  await handleStripeEvent(event);
  let member = await db().membership.findUniqueOrThrow({
    where: { orderId: order.id },
    include: { invoices: true },
  });
  assert.equal(member.admission, "APPLIED");
  assert.equal(member.invoices.length, 1);
  assert.equal(member.invoices[0].isInitial, false);
  assert.equal(
    await db().outboxEmail.count({
      where: { key: `invoice:${invoiceId}:PAID` },
    }),
    1,
  );
  api.charges.retrieve = (async () => ({
    id: `${prefix}-charge`,
    payment_intent: paymentIntent,
    amount_refunded: 1190,
    refunded: true,
  })) as unknown as typeof api.charges.retrieve;
  const refund = {
    id: `${prefix}-refund-event`,
    type: "charge.refunded",
    data: { object: { id: `${prefix}-charge` } },
  } as unknown as Stripe.Event;
  events.push(refund.id);
  await handleStripeEvent(refund);
  await handleStripeEvent(refund);
  member = await db().membership.findUniqueOrThrow({
    where: { orderId: order.id },
    include: { invoices: true },
  });
  assert.equal(member.invoices[0].refunded, 1190);
  assert.equal(member.invoices[0].status, "REFUNDED");
  assert.equal(member.admission, "APPLIED");
  assert.equal(
    (await db().order.findUniqueOrThrow({ where: { id: order.id } })).payment,
    "PAID",
  );
  assert.equal(
    await db().outboxEmail.count({
      where: { key: `invoice:${invoiceId}:refund:1190` },
    }),
    1,
  );
});

test("a subscription initial invoice maps its PaymentIntent to the order and stays out of renewal revenue", async () => {
  const order = await makeOrder("manual");
  const subId = `${prefix}-initial-sub`;
  const pi = `${prefix}-initial-pi`;
  const invId = `${prefix}-initial-invoice`;
  const initialSession = {
    ...session(order.id),
    payment_intent: null,
    subscription: subId,
  };
  await transaction((tx) => settleSession(tx, initialSession));
  await db().membership.update({
    where: { orderId: order.id },
    data: { recurring: true },
  });
  const invoice = {
    id: invId,
    currency: "eur",
    status: "paid",
    billing_reason: "subscription_create",
    amount_paid: 1190,
    amount_due: 1190,
    parent: { subscription_details: { subscription: subId } },
    status_transitions: { paid_at: 1800000000 },
    lines: { data: [] },
  } as unknown as Stripe.Invoice;
  const sub = {
    id: subId,
    status: "active",
    metadata: { orderId: order.id },
    cancel_at_period_end: false,
    items: { data: [] },
  } as unknown as Stripe.Subscription;
  const api = stripe();
  api.checkout.sessions.retrieve = (async () =>
    initialSession) as unknown as typeof api.checkout.sessions.retrieve;
  api.invoices.retrieve = (async () =>
    invoice) as unknown as typeof api.invoices.retrieve;
  api.subscriptions.retrieve = (async () =>
    sub) as unknown as typeof api.subscriptions.retrieve;
  api.invoicePayments.list = (async () => ({
    data: [
      { is_default: true, invoice: invId, payment: { payment_intent: pi } },
    ],
  })) as unknown as typeof api.invoicePayments.list;
  const event = {
    id: `${prefix}-initial-event`,
    type: "invoice.paid",
    data: { object: invoice },
  } as unknown as Stripe.Event;
  events.push(event.id);
  await handleStripeEvent(event);
  assert.equal(
    (await db().order.findUniqueOrThrow({ where: { id: order.id } }))
      .stripePaymentIntentId,
    pi,
  );
  assert.equal(
    (
      await db().contributionPayment.findUniqueOrThrow({
        where: { stripeInvoiceId: invId },
      })
    ).isInitial,
    true,
  );
  api.charges.retrieve = (async () => ({
    id: `${prefix}-initial-charge`,
    payment_intent: pi,
    amount_refunded: 1190,
    refunded: true,
  })) as unknown as typeof api.charges.retrieve;
  const refund = {
    id: `${prefix}-initial-refund`,
    type: "charge.refunded",
    data: { object: { id: `${prefix}-initial-charge` } },
  } as unknown as Stripe.Event;
  events.push(refund.id);
  await handleStripeEvent(refund);
  assert.equal(
    (await db().order.findUniqueOrThrow({ where: { id: order.id } })).payment,
    "REFUNDED",
  );
  assert.equal(
    (
      await db().contributionPayment.findUniqueOrThrow({
        where: { stripeInvoiceId: invId },
      })
    ).refunded,
    1190,
  );
});

test("an uncertain Stripe session creation keeps inventory reserved; a definitive rejection releases once", async () => {
  const { ensureStripeSession } = await import("../../src/lib/server/checkout");
  const StripeSDK = (await import("stripe")).default;
  await db().variant.update({
    where: { id: variantId },
    data: { stock: 1, reserved: 1 },
  });
  const order = await makeOrder();
  const api = stripe();
  api.checkout.sessions.create = (async () => {
    throw new StripeSDK.errors.StripeConnectionError({
      message: "Test network interruption",
    });
  }) as unknown as typeof api.checkout.sessions.create;
  await assert.rejects(ensureStripeSession(order.id));
  assert.equal(
    (await db().variant.findUniqueOrThrow({ where: { id: variantId } }))
      .reserved,
    1,
  );
  assert.equal(
    (await db().order.findUniqueOrThrow({ where: { id: order.id } })).payment,
    "PENDING",
  );
  api.checkout.sessions.create = (async () => {
    throw new StripeSDK.errors.StripeInvalidRequestError({
      message: "Test rejected parameters",
    });
  }) as unknown as typeof api.checkout.sessions.create;
  await assert.rejects(ensureStripeSession(order.id));
  assert.equal(
    (await db().variant.findUniqueOrThrow({ where: { id: variantId } }))
      .reserved,
    0,
  );
  assert.equal(
    (await db().order.findUniqueOrThrow({ where: { id: order.id } })).payment,
    "FAILED",
  );
});

test("order links resist tampering and checkout JSON limits apply without Content-Length", async () => {
  const { orderToken, verifyOrderToken, readJsonLimited } =
    await import("../../src/lib/server/security");
  const token = orderToken("integration-order");
  assert.equal(verifyOrderToken(token), "integration-order");
  assert.equal(verifyOrderToken(token + "x"), null);
  assert.equal(
    verifyOrderToken(token.replace("integration-order", "another-order")),
    null,
  );
  const req = new Request("http://localhost/checkout", {
    method: "POST",
    body: JSON.stringify({ data: "x".repeat(40000) }),
  });
  await assert.rejects(readJsonLimited(req), /zu groß/);
  assert.deepEqual(
    await readJsonLimited(
      new Request("http://localhost/checkout", {
        method: "POST",
        body: '{"ok":true}',
      }),
    ),
    { ok: true },
  );
});
