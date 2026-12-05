import "server-only";
import { Resend } from "resend";
import type { Transaction } from "./db";
import { db } from "./db";
import { appUrl, orderToken } from "./security";
import { formatMoney } from "@/lib/commerce/rules";
export async function enqueueOrderEmail(
  tx: Transaction,
  orderId: string,
  type: "paid" | "shipped" | "refunded",
) {
  const order = await tx.order.findUniqueOrThrow({
    where: { id: orderId },
    include: { items: true, membership: true },
  });
  const title =
    type === "paid"
      ? "Zahlung bestätigt"
      : type === "shipped"
        ? order.deliveryMethod === "pickup"
          ? "Abholung bestätigt"
          : "Deine Bestellung ist unterwegs"
        : "Erstattung bestätigt";
  const summary = order.items
    .map(
      (i) =>
        `${i.quantity} × ${i.name} · ${i.variantName}: ${formatMoney(i.unitPrice * i.quantity)}\n${i.taxLabel}`,
    )
    .join("\n");
  const member = order.membership;
  const membershipText = member
    ? `\nFördermitgliedschaft im Cider Social Club bei Mappl Streuobst e.V.: ${member.admission === "APPROVED" ? "Aufnahme gemäß hinterlegtem Verfahren bestätigt." : "Dein Antrag wird separat geprüft. Diese Zahlung bestätigt noch keine Aufnahme."}\nBeitrag: ${formatMoney(member.contribution)}${member.recurring ? ` / ${member.intervalCount} ${member.interval === "year" ? "Jahr(e)" : "Monat(e)"}` : " einmalig"}\nLaufzeit: ${member.termMonths} Monate\nBedingungen: ${member.terms}\nVerlängerung: ${member.renewalInfo}\nBeendigung: ${member.cancellationInfo}\nVerwalten: ${appUrl()}/mitgliedschaft/${orderToken(order.id)}`
    : "";
  const snapshot = order.termsSnapshot as {
    legal?: { title: string; body: string; version: string }[];
    deliveryInfo?: string;
    pickupInfo?: string;
  };
  const termsText =
    type === "paid"
      ? (snapshot.legal || [])
          .map((l) => `\n\n${l.title} · ${l.version}\n${l.body}`)
          .join("")
      : "";
  const emailKey =
    type === "refunded"
      ? `${orderId}:refunded:${order.refunded}`
      : `${orderId}:${type}`;
  await tx.outboxEmail.upsert({
    where: { key: emailKey },
    update: {},
    create: {
      key: emailKey,
      recipient: order.email,
      subject: `${title} · ${order.number}`,
      text: `Hallo ${order.name},\n\n${title}.\nBestellung ${order.number}\n\n${summary}\nVersand: ${formatMoney(order.shipping)}\nGesamt: ${formatMoney(order.total)}\nEnthaltene Steuer: ${formatMoney(order.tax)}${type === "refunded" ? `\nErstattet: ${formatMoney(order.refunded)}` : ""}${order.trackingNumber ? `\nSendung: ${order.trackingCarrier} ${order.trackingNumber}\n${order.trackingUrl}` : ""}${membershipText}\n\nBestellinformationen und bestätigte Bedingungen:\n${appUrl()}/bestellung/${orderToken(order.id)}${termsText}\n\nGude aus Bad Camberg!\nMapplwein · Mappl Streuobst e.V.`,
    },
  });
}
export async function flushOutbox(limit = 15) {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM)
    return { sent: 0, configured: false };
  const resend = new Resend(process.env.RESEND_API_KEY);
  const pending = await db().outboxEmail.findMany({
    where: {
      sentAt: null,
      attempts: { lt: 20 },
      OR: [{ lockedUntil: null }, { lockedUntil: { lt: new Date() } }],
    },
    take: limit,
    orderBy: { createdAt: "asc" },
  });
  let sent = 0;
  for (const row of pending) {
    const claim = await db().outboxEmail.updateMany({
      where: {
        id: row.id,
        sentAt: null,
        OR: [{ lockedUntil: null }, { lockedUntil: { lt: new Date() } }],
      },
      data: {
        lockedUntil: new Date(Date.now() + 120000),
        attempts: { increment: 1 },
      },
    });
    if (!claim.count) continue;
    try {
      const result = await resend.emails.send(
        {
          from: process.env.EMAIL_FROM,
          to: row.recipient,
          subject: row.subject,
          text: row.text,
        },
        { idempotencyKey: row.key },
      );
      if (result.error) throw new Error("EMAIL_DELIVERY_FAILED");
      await db().outboxEmail.update({
        where: { id: row.id },
        data: { sentAt: new Date(), lockedUntil: null },
      });
      sent++;
    } catch {
      await db().outboxEmail.update({
        where: { id: row.id },
        data: { lockedUntil: new Date(Date.now() + 300000) },
      });
    }
  }
  return { sent, configured: true };
}
