import "server-only";
import { randomUUID } from "node:crypto";
import Stripe from "stripe";
import { Prisma } from "@/generated/prisma/client";
import { db, transaction } from "./db";
import { getSettings, getLegal } from "./data";
import { appUrl, hash, orderToken } from "./security";
import { stripe } from "./stripe";
import { releasePending } from "./payments";
import {
  aggregateLines,
  includedTax,
  ShopError,
  validateBasket,
} from "@/lib/commerce/rules";
import { checkoutSchema, type CheckoutInput } from "@/lib/commerce/validation";

export async function ensureStripeSession(orderId: string) {
  const order = await db().order.findUniqueOrThrow({ where: { id: orderId } });
  if (order.stripeSessionId)
    return stripe().checkout.sessions.retrieve(order.stripeSessionId);
  if (order.payment !== "PENDING")
    throw new ShopError("Diese Bestellung ist bereits abgeschlossen.");
  // Stripe retains idempotency results for at least 24 hours. Never create a second
  // session after that recovery window if the original outcome is still unknown.
  if (Date.now() - order.createdAt.getTime() > 23 * 60 * 60 * 1000)
    throw new ShopError(
      "Dieser Zahlungsstart muss durch die Administration mit Stripe abgeglichen werden.",
      409,
    );
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe().checkout.sessions.create(
      order.stripeParams as unknown as Stripe.Checkout.SessionCreateParams,
      { idempotencyKey: `checkout:${order.id}` },
    );
  } catch (error) {
    // Definitive request rejection cannot have charged the customer. Network and
    // unknown provider failures keep reservations until successful reconciliation.
    if (error instanceof Stripe.errors.StripeInvalidRequestError) {
      await transaction((tx) => releasePending(tx, order.id, "FAILED"));
      throw new ShopError(
        "Die Zahlungsseite konnte nicht vorbereitet werden. Bitte erneut versuchen.",
        409,
      );
    }
    throw error;
  }
  await db().order.update({
    where: { id: order.id },
    data: { stripeSessionId: session.id },
  });
  return session;
}

export async function startCheckout(input: CheckoutInput) {
  const data = checkoutSchema.parse(input);
  if (!process.env.DATABASE_URL)
    throw new ShopError("Der Shop wird gerade eingerichtet.", 503);
  const settings = await getSettings();
  if (!settings.shopEnabled || !settings.legalApproved)
    throw new ShopError(
      "Der Shop ist noch nicht für Bestellungen freigeschaltet.",
      503,
    );
  if (
    !settings.contactEmail ||
    !settings.operatorName ||
    !settings.operatorAddress ||
    !process.env.RESEND_API_KEY ||
    !process.env.EMAIL_FROM
  )
    throw new ShopError(
      "Die Bestellabwicklung ist noch nicht vollständig eingerichtet.",
      503,
    );
  stripe();
  const accessTest = orderToken("configuration-check");
  if (!accessTest) throw new ShopError("Bestellzugang nicht eingerichtet.");
  const testMode = process.env.STRIPE_SECRET_KEY!.startsWith("sk_test_");
  const legalSlugs = ["impressum", "datenschutz", "widerruf", "versand", "agb"];
  const legal = await Promise.all(legalSlugs.map(getLegal));
  if (legal.some((l) => !l.approved || !l.version))
    throw new ShopError(
      "Die erforderlichen Kundeninformationen sind noch nicht freigegeben.",
      503,
    );
  data.lines = aggregateLines(data.lines);
  const requestHash = hash(JSON.stringify(data));
  let order = await db().order.findUnique({
    where: { checkoutKey: data.checkoutKey },
  });
  if (order && order.requestHash !== requestHash)
    throw new ShopError(
      "Der Warenkorb hat sich geändert. Bitte den Checkout neu starten.",
      409,
    );
  if (!order) {
    const id = randomUUID();
    const consentAt = new Date();
    const checkoutExpiresAt = new Date(consentAt.getTime() + 35 * 60 * 1000);
    const token = orderToken(id);
    const membershipLegal = await getLegal("mitgliedschaft");
    try {
      order = await transaction(async (tx) => {
        const products = await tx.product.findMany({
          where: {
            variants: {
              some: { id: { in: data.lines.map((l) => l.variantId) } },
            },
          },
          include: { variants: true },
        });
        const items = validateBasket(products, data.lines, settings, testMode);
        const membership = items.find((i) => i.product.kind === "MEMBERSHIP");
        const physical = items.some((i) => i.product.kind === "PHYSICAL");
        if (
          membership &&
          (!data.membershipConsent ||
            !membershipLegal.approved ||
            !membershipLegal.version)
        )
          throw new ShopError(
            "Bitte die freigegebenen Mitgliedschaftsbedingungen bestätigen.",
          );
        if (
          membership?.product.requiredFields.includes("phone") &&
          !data.phone.trim()
        )
          throw new ShopError(
            "Für diesen Antrag wird eine Telefonnummer benötigt.",
          );
        if (
          membership?.product.requiredFields.includes("birthDate") &&
          (!/^\d{4}-\d{2}-\d{2}$/.test(data.birthDate) ||
            Number.isNaN(Date.parse(data.birthDate)) ||
            Date.parse(data.birthDate) > Date.now())
        )
          throw new ShopError("Bitte ein gültiges Geburtsdatum angeben.");
        if (physical && data.deliveryMethod === "none")
          throw new ShopError("Bitte Versand oder Abholung wählen.");
        if (!physical && data.deliveryMethod !== "none")
          throw new ShopError(
            "Für dieses Angebot ist kein Versand erforderlich.",
          );
        if (
          physical &&
          data.deliveryMethod === "shipping" &&
          (!settings.shippingEnabled ||
            !settings.shippingLabel ||
            !settings.deliveryInfo)
        )
          throw new ShopError(
            "Versand ist noch nicht vollständig eingerichtet.",
          );
        if (
          physical &&
          data.deliveryMethod === "pickup" &&
          (!settings.pickupEnabled || !settings.pickupInfo)
        )
          throw new ShopError("Abholung ist noch nicht eingerichtet.");
        if (
          items.some((i) => i.product.containsAlcohol) &&
          (!data.ageConfirmed || !settings.ageVerificationInfo)
        )
          throw new ShopError("Bitte die Altersanforderungen bestätigen.");
        for (const item of items.filter((i) => i.product.trackStock)) {
          const count =
            await tx.$executeRaw`UPDATE "Variant" SET "reserved" = "reserved" + ${item.quantity} WHERE "id" = ${item.variant.id} AND "active" = true AND "stock" - "reserved" >= ${item.quantity}`;
          if (count !== 1)
            throw new ShopError(
              `${item.product.name} ist in dieser Menge nicht mehr verfügbar.`,
              409,
            );
        }
        const subtotal = items.reduce(
          (sum, i) => sum + i.unitPrice * i.quantity,
          0,
        );
        const shipping =
          physical && data.deliveryMethod === "shipping"
            ? settings.shippingPrice
            : 0;
        const total = subtotal + shipping;
        const tax = items.reduce(
          (sum, i) =>
            sum + includedTax(i.unitPrice * i.quantity, i.product.taxRateBps!),
          includedTax(shipping, settings.shippingTaxRateBps),
        );
        const recurring = !!membership?.product.recurring;
        const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
          items.map((i) => ({
            quantity: i.quantity,
            price_data: {
              currency: "eur",
              unit_amount: i.unitPrice,
              tax_behavior: "inclusive",
              product_data: {
                name: `${i.product.name}${i.variant.name !== "Einheitsgröße" ? ` · ${i.variant.name}` : ""}`,
                description: i.product.taxLabel,
              },
              ...(recurring
                ? {
                    recurring: {
                      interval: membership!.product.interval as
                        "month" | "year",
                      interval_count: membership!.product.intervalCount,
                    },
                  }
                : {}),
            },
          }));
        if (shipping)
          lineItems.push({
            quantity: 1,
            price_data: {
              currency: "eur",
              unit_amount: shipping,
              tax_behavior: "inclusive",
              product_data: {
                name: "Versand",
                description: settings.shippingLabel,
              },
            },
          });
        const stripeParams: Stripe.Checkout.SessionCreateParams = {
          mode: recurring ? "subscription" : "payment",
          line_items: lineItems,
          customer_email: data.email,
          client_reference_id: id,
          metadata: { orderId: id },
          locale: "de",
          allowed_payment_method_types: ["card"],
          billing_address_collection: "required",
          expires_at: Math.floor(checkoutExpiresAt.getTime() / 1000),
          success_url: `${appUrl()}/bestellung/${token}`,
          cancel_url: `${appUrl()}/checkout?abgebrochen=1`,
          ...(recurring
            ? { subscription_data: { metadata: { orderId: id } } }
            : { payment_intent_data: { metadata: { orderId: id } } }),
          custom_text: {
            submit: {
              message: membership
                ? "Die Beitragszahlung und die Aufnahme in den Verein sind getrennte Vorgänge. Es gelten die zuvor bestätigten Bedingungen."
                : `Es gelten die zuvor angezeigten Bestell- und Versandinformationen. ${settings.deliveryInfo}`.slice(
                    0,
                    1200,
                  ),
            },
          },
        };
        return tx.order.create({
          data: {
            id,
            number: `CSC-${consentAt.getUTCFullYear()}-${id.replaceAll("-", "").slice(0, 10).toUpperCase()}`,
            checkoutKey: data.checkoutKey,
            requestHash,
            name: data.billingAddress.name,
            email: data.email,
            phone: data.phone,
            billingAddress: data.billingAddress,
            shippingAddress: physical
              ? data.shippingAddress || data.billingAddress
              : Prisma.JsonNull,
            deliveryMethod: data.deliveryMethod,
            fulfillment: physical ? "OPEN" : "NOT_REQUIRED",
            subtotal,
            shipping,
            total,
            tax,
            stripeParams: JSON.parse(JSON.stringify(stripeParams)),
            checkoutExpiresAt,
            consentAt,
            termsSnapshot: {
              legal: legal.map((l, i) => ({ slug: legalSlugs[i], ...l })),
              membership: membership ? membershipLegal : null,
              deliveryInfo: settings.deliveryInfo,
              pickupInfo: settings.pickupInfo,
              ageVerificationInfo: items.some((i) => i.product.containsAlcohol)
                ? settings.ageVerificationInfo
                : null,
              ageConfirmed: data.ageConfirmed,
            },
            items: {
              create: items.map((i) => ({
                productId: i.product.id,
                variantId: i.variant.id,
                name: i.product.name,
                variantName: i.variant.name,
                kind: i.product.kind,
                quantity: i.quantity,
                unitPrice: i.unitPrice,
                taxRateBps: i.product.taxRateBps!,
                taxLabel: i.product.taxLabel,
                image: i.product.imageUrls[0],
                trackStock: i.product.trackStock,
              })),
            },
            ...(membership
              ? {
                  membership: {
                    create: {
                      productId: membership.product.id,
                      name: data.billingAddress.name,
                      email: data.email,
                      phone: data.phone,
                      birthDate: data.birthDate,
                      contribution: membership.unitPrice,
                      recurring,
                      interval: membership.product.interval,
                      intervalCount: membership.product.intervalCount,
                      termMonths: membership.product.termMonths,
                      terms: membership.product.membershipTerms,
                      renewalInfo: membership.product.renewalInfo,
                      cancellationInfo: membership.product.cancellationInfo,
                      admissionPolicy: membership.product.admissionPolicy,
                    },
                  },
                }
              : {}),
          },
        });
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === "P2002"
      ) {
        order = await db().order.findUnique({
          where: { checkoutKey: data.checkoutKey },
        });
        if (!order || order.requestHash !== requestHash)
          throw new ShopError(
            "Der Checkout konnte nicht gestartet werden. Bitte erneut versuchen.",
            409,
          );
      } else throw e;
    }
  }
  const session = await ensureStripeSession(order!.id);
  if (session.status === "expired")
    throw new ShopError(
      "Diese Zahlung ist abgelaufen. Bitte den Checkout neu starten.",
      409,
    );
  return {
    url: session.url || `${appUrl()}/bestellung/${orderToken(order!.id)}`,
  };
}
