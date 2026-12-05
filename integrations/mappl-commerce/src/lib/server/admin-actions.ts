"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "./auth";
import { db, transaction } from "./db";
import {
  productSchema,
  settingsSchema,
  pageSchema,
  legalSchema,
} from "@/lib/commerce/validation";
import { legalTitles } from "@/lib/commerce/defaults";
import { ShopError } from "@/lib/commerce/rules";
import { stripe } from "./stripe";
import { enqueueOrderEmail, flushOutbox } from "./mail";
import { releasePending, settleSession } from "./payments";
import { ensureStripeSession } from "./checkout";
export type ActionState = { error?: string; success?: string; id?: string };
function actionError(e: unknown): ActionState {
  if (e instanceof z.ZodError)
    return { error: e.issues[0]?.message || "Bitte die Angaben prüfen." };
  if (e instanceof ShopError) return { error: e.message };
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
    return { error: "Diese Artikelnummer oder URL wird bereits verwendet." };
  return {
    error:
      "Speichern fehlgeschlagen. Bitte die Angaben prüfen und erneut versuchen.",
  };
}
function refreshStore() {
  revalidatePath("/", "layout");
}
export async function saveProduct(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  try {
    const parsed = productSchema.parse(JSON.parse(String(form.get("payload"))));
    const { id, variants, ...data } = parsed;
    if (data.containsAlcohol && data.status === "ACTIVE") {
      const row = await db().content.findUnique({ where: { key: "settings" } });
      if (
        !(row?.value as { ageVerificationReady?: boolean })
          ?.ageVerificationReady
      )
        throw new ShopError(
          "Alkoholangebote erst nach Einrichtung der Altersprüfung veröffentlichen.",
        );
    }
    const product = await transaction(async (tx) => {
      const p = id
        ? await tx.product.update({ where: { id }, data })
        : await tx.product.create({ data });
      const current = await tx.variant.findMany({ where: { productId: p.id } });
      for (const v of variants) {
        if (v.id) {
          const existing = current.find((x) => x.id === v.id);
          if (!existing)
            throw new ShopError("Diese Variante gehört nicht zum Produkt.");
          const { id: variantId, ...fields } = v;
          const count = await tx.variant.updateMany({
            where: {
              id: variantId,
              productId: p.id,
              reserved: { lte: fields.stock },
            },
            data: fields,
          });
          if (!count.count)
            throw new ShopError(
              `${v.name}: Der Bestand darf nicht unter die reservierte Menge fallen.`,
            );
        } else await tx.variant.create({ data: { ...v, productId: p.id } });
      }
      const removed = current.filter(
        (v) => !variants.some((x) => x.id === v.id),
      );
      if (removed.some((v) => v.reserved > 0))
        throw new ShopError(
          "Reservierte Varianten können erst nach Abschluss der offenen Zahlungen entfernt werden.",
        );
      await tx.variant.updateMany({
        where: { id: { in: removed.map((v) => v.id) } },
        data: { active: false },
      });
      await tx.auditLog.create({
        data: {
          actorId: admin.id,
          action: id ? "product.updated" : "product.created",
          entityId: p.id,
        },
      });
      return p;
    });
    refreshStore();
    return { success: "Produkt gespeichert.", id: product.id };
  } catch (e) {
    return actionError(e);
  }
}
export async function deleteProduct(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  try {
    const id = z.string().trim().min(1).parse(form.get("id"));
    await transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id },
        include: {
          variants: { select: { reserved: true } },
          _count: { select: { orderItems: true, memberships: true } },
        },
      });
      if (!product)
        throw new ShopError("Dieses Produkt wurde bereits gelöscht.");
      if (product._count.orderItems || product._count.memberships)
        throw new ShopError(
          "Dieses Produkt ist mit Bestellungen oder Mitgliedschaften verknüpft. Bitte unter Veröffentlichung archivieren, damit die zugehörigen Daten erhalten bleiben.",
        );
      if (product.variants.some((variant) => variant.reserved > 0))
        throw new ShopError(
          "Dieses Produkt hat noch reservierte Bestände und kann erst nach Abschluss der offenen Zahlungen gelöscht werden.",
        );
      await tx.variant.deleteMany({ where: { productId: id } });
      await tx.product.delete({ where: { id } });
      await tx.auditLog.create({
        data: { actorId: admin.id, action: "product.deleted", entityId: id },
      });
    });
  } catch (e) {
    if (e instanceof ShopError) return { error: e.message };
    return {
      error:
        "Löschen fehlgeschlagen. Bitte die Produktseite neu laden und erneut versuchen. Produkte mit Bestellungen oder Mitgliedschaften können nur archiviert werden.",
    };
  }
  refreshStore();
  redirect("/admin/produkte?geloescht=1");
}
export async function saveStock(
  variantId: string,
  stock: number,
): Promise<ActionState> {
  const admin = await requireAdmin();
  try {
    z.string().min(1).parse(variantId);
    z.number().int().min(0).max(100000).parse(stock);
    await transaction(async (tx) => {
      const result = await tx.variant.updateMany({
        where: { id: variantId, reserved: { lte: stock } },
        data: { stock },
      });
      if (!result.count)
        throw new ShopError(
          "Der Bestand darf nicht unter die reservierte Menge fallen. Bitte neu laden.",
        );
      await tx.auditLog.create({
        data: {
          actorId: admin.id,
          action: "inventory.updated",
          entityId: variantId,
        },
      });
    });
    refreshStore();
    return { success: "Bestand gespeichert." };
  } catch (e) {
    return actionError(e);
  }
}
export async function saveContent(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  try {
    const key = String(form.get("key"));
    const raw = JSON.parse(String(form.get("payload")));
    let value: Prisma.InputJsonValue;
    if (key === "settings") {
      const s = settingsSchema.parse(raw);
      if (
        s.shopEnabled &&
        (!s.legalApproved ||
          !s.operatorName ||
          !s.operatorAddress ||
          !s.contactEmail)
      )
        throw new ShopError(
          "Vor dem Verkaufsstart Betreiber, Kontakt und rechtliche Freigabe ergänzen.",
        );
      if (s.shippingEnabled && (!s.shippingLabel || !s.deliveryInfo))
        throw new ShopError(
          "Bitte Preis- und Lieferinformationen zum Versand ergänzen.",
        );
      if (s.pickupEnabled && !s.pickupInfo)
        throw new ShopError("Bitte Abholinformationen ergänzen.");
      if (s.ageVerificationReady && !s.ageVerificationInfo)
        throw new ShopError(
          "Bitte das tatsächlich eingerichtete Altersprüfverfahren beschreiben.",
        );
      value = s;
    } else if (["page:home", "page:about", "page:membership"].includes(key))
      value = pageSchema.parse(raw);
    else if (
      key.startsWith("legal:") &&
      Object.hasOwn(legalTitles, key.slice(6))
    )
      value = legalSchema.parse(raw);
    else throw new ShopError("Unbekannter Inhaltsbereich.");
    await transaction(async (tx) => {
      await tx.content.upsert({
        where: { key },
        create: { key, value },
        update: { value },
      });
      await tx.auditLog.create({
        data: { actorId: admin.id, action: "content.updated", entityId: key },
      });
    });
    refreshStore();
    return { success: "Änderungen gespeichert." };
  } catch (e) {
    return actionError(e);
  }
}
export async function shipOrder(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  try {
    const input = z
      .object({
        orderId: z.string().min(1),
        trackingCarrier: z.string().max(100),
        trackingNumber: z.string().max(200),
        trackingUrl: z.union([
          z.url().refine((v) => v.startsWith("https://")),
          z.literal(""),
        ]),
      })
      .parse(Object.fromEntries(form));
    await transaction(async (tx) => {
      const order = await tx.order.findUniqueOrThrow({
        where: { id: input.orderId },
      });
      if (
        !["PAID", "PARTIALLY_REFUNDED"].includes(order.payment) ||
        order.fulfillment !== "OPEN"
      )
        throw new ShopError(
          "Nur bezahlte, offene Bestellungen können versendet werden.",
        );
      if (
        order.deliveryMethod === "shipping" &&
        (!input.trackingCarrier || !input.trackingNumber)
      )
        throw new ShopError("Bitte Versanddienst und Sendungsnummer angeben.");
      await tx.order.update({
        where: { id: order.id },
        data: {
          fulfillment:
            order.deliveryMethod === "pickup" ? "COLLECTED" : "SHIPPED",
          shippedAt: new Date(),
          trackingCarrier: input.trackingCarrier,
          trackingNumber: input.trackingNumber,
          trackingUrl: input.trackingUrl,
        },
      });
      await enqueueOrderEmail(tx, order.id, "shipped");
      await tx.auditLog.create({
        data: {
          actorId: admin.id,
          action: "order.shipped",
          entityId: order.id,
        },
      });
    });
    await flushOutbox();
    refreshStore();
    return {
      success: "Status gespeichert. Versandnachricht wurde eingeplant.",
    };
  } catch (e) {
    return actionError(e);
  }
}
export async function cancelOrder(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  try {
    const id = z.string().min(1).parse(form.get("orderId"));
    const order = await db().order.findUniqueOrThrow({ where: { id } });
    if (order.payment !== "PENDING")
      throw new ShopError(
        "Bezahlte Bestellungen bitte über eine Erstattung bearbeiten.",
      );
    const session = await ensureStripeSession(id);
    if (session.status === "complete") {
      if (session.payment_status === "paid")
        await transaction((tx) => settleSession(tx, session));
      throw new ShopError(
        "Die Zahlung ist bereits abgeschlossen oder wird verarbeitet. Bitte den aktualisierten Zahlungsstatus prüfen.",
      );
    }
    const expired =
      session.status === "expired"
        ? session
        : await stripe().checkout.sessions.expire(session.id);
    if (expired.status !== "expired")
      throw new ShopError(
        "Zahlung konnte noch nicht sicher geschlossen werden.",
      );
    await transaction(async (tx) => {
      await releasePending(tx, id);
      await tx.auditLog.create({
        data: { actorId: admin.id, action: "order.cancelled", entityId: id },
      });
    });
    refreshStore();
    return { success: "Zahlung geschlossen und Reservierung freigegeben." };
  } catch (e) {
    return actionError(e);
  }
}
export async function refundOrder(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  try {
    if (form.get("confirm") !== "on")
      throw new ShopError("Bitte die Erstattung bestätigen.");
    const id = z.string().min(1).parse(form.get("orderId"));
    const order = await db().order.findUniqueOrThrow({ where: { id } });
    if (
      !["PAID", "PARTIALLY_REFUNDED"].includes(order.payment) ||
      !order.stripePaymentIntentId
    )
      throw new ShopError(
        "Für diese Zahlung ist eine Erstattung hier noch nicht verfügbar. Wiederkehrende Rechnungen können im Stripe-Dashboard erstattet werden.",
      );
    await stripe().refunds.create(
      {
        payment_intent: order.stripePaymentIntentId,
        amount: order.total - order.refunded,
      },
      { idempotencyKey: `refund:${order.id}:${order.refunded}` },
    );
    await db().auditLog.create({
      data: {
        actorId: admin.id,
        action: "order.refund_requested",
        entityId: id,
      },
    });
    refreshStore();
    return {
      success:
        "Erstattung bei Stripe beauftragt. Der bestätigte Status wird per Webhook übernommen. Rücksendungen bei Bedarf separat einlagern.",
    };
  } catch (e) {
    return actionError(e);
  }
}
export async function updateMembership(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  try {
    const input = z
      .object({
        id: z.string().min(1),
        admission: z.enum(["APPLIED", "APPROVED", "REJECTED", "ENDED"]),
        notes: z.string().max(10000),
        endedAt: z.string().optional(),
      })
      .parse(Object.fromEntries(form));
    const m = await db().membership.findUniqueOrThrow({
      where: { id: input.id },
    });
    if (input.admission === "APPROVED" && m.billingStatus !== "PAID")
      throw new ShopError(
        "Die Aufnahme kann erst nach bestätigter Beitragszahlung erfolgen.",
      );
    if (
      ["REJECTED", "ENDED"].includes(input.admission) &&
      m.recurring &&
      m.stripeSubscriptionId &&
      !m.cancelAtPeriodEnd &&
      !["CANCELED", "INCOMPLETE_EXPIRED"].includes(m.billingStatus) &&
      form.get("stopRecurring") !== "on"
    )
      throw new ShopError(
        "Bitte vor Ablehnung oder Beendigung auch den wiederkehrenden Einzug stoppen.",
      );
    let end: Date | null = null;
    if (input.admission === "ENDED") {
      if (!input.endedAt || Number.isNaN(Date.parse(input.endedAt)))
        throw new ShopError(
          "Bitte ein wirksames Beendigungsdatum gemäß Bedingungen angeben.",
        );
      end = new Date(input.endedAt);
    }
    if (form.get("stopRecurring") === "on") {
      if (!m.stripeSubscriptionId)
        throw new ShopError("Keine wiederkehrende Zahlung vorhanden.");
      await stripe().subscriptions.update(
        m.stripeSubscriptionId,
        { cancel_at_period_end: true },
        { idempotencyKey: `membership-stop:${m.id}` },
      );
    }
    await transaction(async (tx) => {
      await tx.membership.update({
        where: { id: input.id },
        data: {
          admission: input.admission,
          notes: input.notes,
          approvedAt:
            input.admission === "APPROVED"
              ? m.approvedAt || new Date()
              : m.approvedAt,
          endedAt: end,
          ...(form.get("stopRecurring") === "on"
            ? { cancelAtPeriodEnd: true }
            : {}),
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: admin.id,
          action: "membership.updated",
          entityId: m.id,
        },
      });
      if (m.admission !== input.admission)
        await tx.outboxEmail.create({
          data: {
            key: `membership:${m.id}:${input.admission}:${Date.now()}`,
            recipient: m.email,
            subject: "Dein Mitgliedschaftsantrag · Cider Social Club",
            text: `Hallo ${m.name},\n\nDer Aufnahmestatus deines Antrags wurde aktualisiert: ${input.admission === "APPROVED" ? "Aufnahme bestätigt" : input.admission === "REJECTED" ? "Antrag abgelehnt" : input.admission === "ENDED" ? `Mitgliedschaft beendet zum ${input.endedAt}` : "Antrag in Prüfung"}.\nZahlung und Aufnahme sind getrennte Vorgänge. Bei Ablehnung wird eine gegebenenfalls erforderliche Erstattung separat bearbeitet.\n\nCider Social Club · Mappl Streuobst e.V.\nBad Camberg im Taunus`,
          },
        });
    });
    await flushOutbox();
    refreshStore();
    return { success: "Mitgliedschaft gespeichert." };
  } catch (e) {
    return actionError(e);
  }
}
export async function retryEmails(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  await requireAdmin();
  void form;
  const result = await flushOutbox();
  revalidatePath("/admin");
  return {
    success: result.configured
      ? `${result.sent} Nachrichten versendet.`
      : "E-Mail-Dienst ist noch nicht konfiguriert.",
  };
}

export async function refundContribution(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  try {
    if (form.get("confirm") !== "on")
      throw new ShopError("Bitte die Beitragserstattung bestätigen.");
    const id = z.string().min(1).parse(form.get("contributionId"));
    const entry = await db().contributionPayment.findUniqueOrThrow({
      where: { id },
    });
    if (!entry.stripePaymentIntentId || entry.amount <= entry.refunded)
      throw new ShopError(
        "Für diesen Beitrag ist keine offene Erstattung verfügbar.",
      );
    await stripe().refunds.create(
      {
        payment_intent: entry.stripePaymentIntentId,
        amount: entry.amount - entry.refunded,
      },
      { idempotencyKey: `contribution-refund:${entry.id}:${entry.refunded}` },
    );
    await db().auditLog.create({
      data: {
        actorId: admin.id,
        action: "contribution.refund_requested",
        entityId: id,
      },
    });
    refreshStore();
    return {
      success:
        "Beitragserstattung beauftragt. Der bestätigte Status wird per Webhook übernommen.",
    };
  } catch (e) {
    return actionError(e);
  }
}
