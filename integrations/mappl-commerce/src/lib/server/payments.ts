import "server-only";
import type Stripe from "stripe";
import { Prisma } from "@/generated/prisma/client";
import { db, transaction, type Transaction } from "./db";
import { contributionPeriod } from "@/lib/commerce/rules";
import { stripe } from "./stripe";
import { enqueueOrderEmail } from "./mail";
import { syncContribution, syncContributionRefund } from "./billing";

export async function settleSession(
  tx: Transaction,
  session: Stripe.Checkout.Session,
) {
  const orderId = session.metadata?.orderId;
  if (!orderId) return;
  const order = await tx.order.findUnique({
    where: { id: orderId },
    include: { items: true, membership: true },
  });
  if (!order) throw new Error("ORDER_NOT_FOUND");
  if (order.stripeSessionId && order.stripeSessionId !== session.id)
    throw new Error("SESSION_MISMATCH");
  if (session.payment_status !== "paid") return;
  if (session.currency !== "eur" || session.amount_total !== order.total)
    throw new Error("PAYMENT_AMOUNT_MISMATCH");
  const paidAt = new Date();
  const changed = await tx.order.updateMany({
    where: { id: order.id, payment: "PENDING" },
    data: {
      payment: "PAID",
      paidAt,
      stripeSessionId: session.id,
      stripePaymentIntentId:
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id,
      stripeCustomerId:
        typeof session.customer === "string"
          ? session.customer
          : session.customer?.id,
    },
  });
  if (!changed.count) return;
  for (const item of order.items.filter((i) => i.trackStock)) {
    const changedStock = await tx.variant.updateMany({
      where: {
        id: item.variantId,
        reserved: { gte: item.quantity },
        stock: { gte: item.quantity },
      },
      data: {
        stock: { decrement: item.quantity },
        reserved: { decrement: item.quantity },
      },
    });
    if (changedStock.count !== 1) throw new Error("STOCK_INVARIANT");
  }
  if (order.membership) {
    const m = order.membership;
    await tx.membership.update({
      where: { id: m.id },
      data: {
        billingStatus: "PAID",
        stripeSubscriptionId:
          typeof session.subscription === "string"
            ? session.subscription
            : session.subscription?.id,
        stripeCustomerId:
          typeof session.customer === "string"
            ? session.customer
            : session.customer?.id,
        periodStart: paidAt,
        periodEnd: contributionPeriod(paidAt, m.termMonths || 12),
        ...(m.admissionPolicy === "automatic" && m.admission === "APPLIED"
          ? { admission: "APPROVED", approvedAt: paidAt }
          : {}),
      },
    });
  }
  await enqueueOrderEmail(tx, order.id, "paid");
}

export async function releasePending(
  tx: Transaction,
  orderId: string,
  payment: "EXPIRED" | "FAILED" = "EXPIRED",
) {
  const changed = await tx.order.updateMany({
    where: { id: orderId, payment: "PENDING" },
    data: { payment, fulfillment: "CANCELLED" },
  });
  if (!changed.count) return;
  const items = await tx.orderItem.findMany({
    where: { orderId, trackStock: true },
  });
  for (const item of items) {
    const changedStock = await tx.variant.updateMany({
      where: { id: item.variantId, reserved: { gte: item.quantity } },
      data: { reserved: { decrement: item.quantity } },
    });
    if (changedStock.count !== 1) throw new Error("RESERVATION_INVARIANT");
  }
  await tx.membership.updateMany({
    where: { orderId },
    data: { billingStatus: payment },
  });
}

export async function handleStripeEvent(event: Stripe.Event) {
  // Fetch current remote objects before the transaction; delivery order is not authoritative.
  let session: Stripe.Checkout.Session | undefined;
  let subscription: Stripe.Subscription | undefined;
  let invoice: Stripe.Invoice | undefined;
  let charge: Stripe.Charge | undefined;
  let invoicePaymentIntent: string | undefined;
  if (
    [
      "checkout.session.completed",
      "checkout.session.async_payment_succeeded",
      "checkout.session.async_payment_failed",
      "checkout.session.expired",
    ].includes(event.type)
  ) {
    session = await stripe().checkout.sessions.retrieve(
      (event.data.object as Stripe.Checkout.Session).id,
    );
  }
  if (
    [
      "customer.subscription.created",
      "customer.subscription.updated",
      "customer.subscription.deleted",
    ].includes(event.type)
  ) {
    subscription = await stripe().subscriptions.retrieve(
      (event.data.object as Stripe.Subscription).id,
    );
  }
  if (["invoice.paid", "invoice.payment_failed"].includes(event.type)) {
    invoice = await stripe().invoices.retrieve(
      (event.data.object as Stripe.Invoice).id,
    );
  }
  if (event.type === "charge.refunded") {
    charge = await stripe().charges.retrieve(
      (event.data.object as Stripe.Charge).id,
    );
    const pi =
      typeof charge.payment_intent === "string"
        ? charge.payment_intent
        : charge.payment_intent?.id;
    if (pi) {
      // A refund may arrive before invoice.paid. Resolve its invoice at Stripe.
      const linked = await stripe().invoicePayments.list({
        payment: { type: "payment_intent", payment_intent: pi },
        limit: 1,
      });
      const inv = linked.data[0]?.invoice;
      if (inv)
        invoice = await stripe().invoices.retrieve(
          typeof inv === "string" ? inv : inv.id,
        );
    }
  }
  if (invoice) {
    const sub = invoice.parent?.subscription_details?.subscription;
    if (sub) {
      subscription = await stripe().subscriptions.retrieve(
        typeof sub === "string" ? sub : sub.id,
      );
      const payments = await stripe().invoicePayments.list({
        invoice: invoice.id,
        limit: 10,
      });
      const pi =
        payments.data.find((p) => p.is_default)?.payment.payment_intent ||
        payments.data[0]?.payment.payment_intent;
      invoicePaymentIntent = typeof pi === "string" ? pi : pi?.id;
    }
  }
  if (subscription?.metadata.orderId && !session) {
    const order = await db().order.findUnique({
      where: { id: subscription.metadata.orderId },
    });
    if (order?.stripeSessionId)
      session = await stripe().checkout.sessions.retrieve(
        order.stripeSessionId,
      );
  }
  try {
    await transaction(async (tx) => {
      await tx.stripeEvent.create({ data: { id: event.id, type: event.type } });
      if (session) {
        if (session.payment_status === "paid") await settleSession(tx, session);
        else if (session.status === "expired" && session.metadata?.orderId)
          await releasePending(tx, session.metadata.orderId);
        else if (
          event.type === "checkout.session.async_payment_failed" &&
          session.metadata?.orderId
        )
          await releasePending(tx, session.metadata.orderId, "FAILED");
      }
      if (subscription?.metadata.orderId) {
        const membership = await tx.membership.findUnique({
          where: { orderId: subscription.metadata.orderId },
        });
        if (membership) {
          const first = subscription.items.data[0];
          await tx.membership.update({
            where: { id: membership.id },
            data: {
              stripeSubscriptionId: subscription.id,
              billingStatus:
                subscription.status === "active"
                  ? "PAID"
                  : subscription.status === "past_due" ||
                      subscription.status === "unpaid"
                    ? "PAST_DUE"
                    : subscription.status === "canceled"
                      ? "CANCELED"
                      : subscription.status.toUpperCase(),
              cancelAtPeriodEnd: subscription.cancel_at_period_end,
              ...(first
                ? {
                    periodStart: new Date(first.current_period_start * 1000),
                    periodEnd: new Date(first.current_period_end * 1000),
                  }
                : {}),
              // Ending payment collection never implicitly accepts or terminates club membership.
            },
          });
          if (invoice)
            await syncContribution(
              tx,
              membership,
              invoice,
              invoicePaymentIntent,
            );
        }
      }
      if (charge) {
        const paymentIntent =
          typeof charge.payment_intent === "string"
            ? charge.payment_intent
            : charge.payment_intent?.id;
        if (paymentIntent) {
          await syncContributionRefund(
            tx,
            paymentIntent,
            charge.amount_refunded,
          );
          const order = await tx.order.findUnique({
            where: { stripePaymentIntentId: paymentIntent },
          });
          if (order && charge.amount_refunded > order.refunded) {
            await tx.order.update({
              where: { id: order.id },
              data: {
                refunded: charge.amount_refunded,
                payment: charge.refunded ? "REFUNDED" : "PARTIALLY_REFUNDED",
              },
            });
            if (charge.refunded)
              await tx.membership.updateMany({
                where: { orderId: order.id, recurring: false },
                data: { billingStatus: "REFUNDED" },
              });
            await enqueueOrderEmail(tx, order.id, "refunded");
          }
        }
      }
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002" &&
      (await db().stripeEvent.findUnique({ where: { id: event.id } }))
    )
      return { duplicate: true };
    throw error;
  }
  return { duplicate: false };
}
