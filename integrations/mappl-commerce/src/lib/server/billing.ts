import "server-only";
import type Stripe from "stripe";
import type { Membership } from "@/generated/prisma/client";
import type { Transaction } from "./db";
import { formatMoney } from "@/lib/commerce/rules";
import { appUrl, orderToken } from "./security";

export async function syncContribution(
  tx: Transaction,
  member: Membership,
  invoice: Stripe.Invoice,
  paymentIntentId?: string,
) {
  if (invoice.currency !== "eur") throw new Error("INVOICE_CURRENCY_MISMATCH");
  const period = invoice.lines.data[0]?.period;
  const initial = invoice.billing_reason === "subscription_create";
  const existing = await tx.contributionPayment.findUnique({
    where: { stripeInvoiceId: invoice.id },
  });
  const paidAt = invoice.status_transitions.paid_at
    ? new Date(invoice.status_transitions.paid_at * 1000)
    : null;
  const refund = existing?.refunded || 0;
  const status =
    refund && refund >= invoice.amount_paid
      ? "REFUNDED"
      : refund
        ? "PARTIALLY_REFUNDED"
        : invoice.status === "paid"
          ? "PAID"
          : invoice.status?.toUpperCase() || "PENDING";
  const data = {
    amount: invoice.amount_paid,
    status,
    paidAt,
    stripePaymentIntentId: paymentIntentId || existing?.stripePaymentIntentId,
    isInitial: initial,
  };
  await tx.contributionPayment.upsert({
    where: { stripeInvoiceId: invoice.id },
    create: {
      ...data,
      stripeInvoiceId: invoice.id,
      membershipId: member.id,
      ...(period
        ? {
            periodStart: new Date(period.start * 1000),
            periodEnd: new Date(period.end * 1000),
          }
        : {}),
    },
    update: data,
  });
  if (initial && paymentIntentId) {
    const order = await tx.order.findUniqueOrThrow({
      where: { id: member.orderId },
    });
    if (
      order.stripePaymentIntentId &&
      order.stripePaymentIntentId !== paymentIntentId
    )
      throw new Error("INITIAL_PAYMENT_MISMATCH");
    await tx.order.update({
      where: { id: member.orderId },
      data: { stripePaymentIntentId: paymentIntentId },
    });
  }
  if ((!initial && status === "PAID") || status === "OPEN") {
    const title =
      status === "PAID"
        ? "Dein Förderbeitrag wurde bezahlt"
        : "Dein Förderbeitrag ist noch offen";
    await tx.outboxEmail.upsert({
      where: { key: `invoice:${invoice.id}:${status}` },
      update: {},
      create: {
        key: `invoice:${invoice.id}:${status}`,
        recipient: member.email,
        subject: `${title} · Cider Social Club`,
        text: `Hallo ${member.name},\n\n${title}.\nBetrag: ${formatMoney(status === "PAID" ? invoice.amount_paid : invoice.amount_due)}\nRechnungsreferenz: ${invoice.id}\n${period ? `Beitragsperiode: ${new Date(period.start * 1000).toISOString().slice(0, 10)} bis ${new Date(period.end * 1000).toISOString().slice(0, 10)}\n` : ""}Eine Beitragszahlung ändert den Aufnahmeentscheid des Vereins nicht.\n\nVerwalten: ${appUrl()}/mitgliedschaft/${orderToken(member.orderId)}\n\nCider Social Club · Mappl Streuobst e.V.\nBad Camberg im Taunus`,
      },
    });
  }
}
export async function syncContributionRefund(
  tx: Transaction,
  paymentIntentId: string,
  refunded: number,
) {
  const entry = await tx.contributionPayment.findUnique({
    where: { stripePaymentIntentId: paymentIntentId },
    include: { membership: true },
  });
  if (!entry || refunded <= entry.refunded) return;
  if (refunded > entry.amount) throw new Error("REFUND_AMOUNT_MISMATCH");
  await tx.contributionPayment.update({
    where: { id: entry.id },
    data: {
      refunded,
      status: refunded === entry.amount ? "REFUNDED" : "PARTIALLY_REFUNDED",
    },
  });
  // The first contribution also has an order confirmation/refund email.
  if (!entry.isInitial)
    await tx.outboxEmail.upsert({
      where: { key: `invoice:${entry.stripeInvoiceId}:refund:${refunded}` },
      update: {},
      create: {
        key: `invoice:${entry.stripeInvoiceId}:refund:${refunded}`,
        recipient: entry.membership.email,
        subject: "Erstattung deines Förderbeitrags · Cider Social Club",
        text: `Hallo ${entry.membership.name},\n\nFür deinen Förderbeitrag wurden insgesamt ${formatMoney(refunded)} erstattet.\nReferenz: ${entry.stripeInvoiceId}\nDie Erstattung ändert die Vereinsmitgliedschaft und künftige Einzüge nicht automatisch.\n\nCider Social Club · Mappl Streuobst e.V.\nBad Camberg im Taunus`,
      },
    });
}
