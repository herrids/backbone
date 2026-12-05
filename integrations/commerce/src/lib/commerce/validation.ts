import { z } from "zod";
export const money = z.number().int().min(0).max(10000000);
export const imageUrl = z
  .string()
  .max(1000)
  .refine(
    (v) =>
      /^\/images\/[a-zA-Z0-9._/-]+$/.test(v) ||
      /^https:\/\/[a-zA-Z0-9-]+\.public\.blob\.vercel-storage\.com\/[a-zA-Z0-9%._~!$&'()*+,;=:@/-]+$/.test(
        v,
      ),
    "Bitte eine lokale Bilddatei oder eine hochgeladene Blob-Bildadresse verwenden.",
  );
export const addressSchema = z.object({
  name: z.string().trim().min(2).max(120),
  street: z.string().trim().min(3).max(160),
  postalCode: z
    .string()
    .regex(/^\d{5}$/, "Bitte eine deutsche Postleitzahl eingeben."),
  city: z.string().trim().min(2).max(100),
  country: z.literal("DE"),
});
export const checkoutSchema = z.object({
  checkoutKey: z.uuid(),
  lines: z
    .array(
      z.object({
        variantId: z.string().min(1).max(100),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(20),
  email: z.email().max(254),
  phone: z.string().trim().max(40).default(""),
  billingAddress: addressSchema,
  shippingAddress: addressSchema.optional(),
  deliveryMethod: z.enum(["shipping", "pickup", "none"]),
  consent: z.literal(true, {
    error: "Bitte die erforderlichen Bedingungen bestätigen.",
  }),
  membershipConsent: z.boolean().default(false),
  ageConfirmed: z.boolean().default(false),
  birthDate: z.string().max(10).default(""),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export const productSchema = z
  .object({
    id: z.string().optional(),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(100),
    name: z.string().trim().min(2).max(160),
    category: z.string().max(100),
    description: z.string().trim().min(5).max(15000),
    kind: z.enum(["PHYSICAL", "DIGITAL", "MEMBERSHIP"]),
    status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
    price: money.positive(),
    imageUrls: z.array(imageUrl).min(1).max(12),
    imageAlt: z.string().min(3).max(300),
    tone: z.enum(["cream", "sage", "orange"]),
    featured: z.boolean(),
    demo: z.boolean(),
    trackStock: z.boolean(),
    lowStockThreshold: z.number().int().min(0).max(100000),
    taxRateBps: z.number().int().min(0).max(10000).nullable(),
    taxLabel: z.string().max(500),
    shippingInfo: z.string().max(3000),
    containsAlcohol: z.boolean(),
    minimumAge: z.number().int().min(1).max(99).nullable(),
    volumeMl: z.number().int().positive().nullable(),
    abv: z.string().max(30),
    legalProductInfo: z.string().max(5000),
    recurring: z.boolean(),
    interval: z.enum(["month", "year"]),
    intervalCount: z.number().int().min(1).max(12),
    termMonths: z.number().int().min(1).max(120).nullable(),
    membershipTerms: z.string().max(15000),
    renewalInfo: z.string().max(5000),
    cancellationInfo: z.string().max(5000),
    benefits: z
      .array(z.string().max(500))
      .max(15)
      .transform((values) => values.map((v) => v.trim()).filter(Boolean)),
    requiredFields: z.array(z.enum(["phone", "birthDate"])).max(2),
    admissionPolicy: z.enum(["manual", "automatic"]),
    variants: z
      .array(
        z.object({
          id: z.string().optional(),
          name: z.string().min(1).max(100),
          sku: z.string().min(1).max(100),
          price: money.positive().nullable(),
          stock: z.number().int().min(0).max(100000),
          active: z.boolean(),
        }),
      )
      .min(1)
      .max(30),
  })
  .superRefine((p, ctx) => {
    const issue = (message: string) =>
      ctx.addIssue({ code: "custom", message });
    if (p.kind === "MEMBERSHIP" && p.trackStock)
      issue("Mitgliedschaften haben keinen Warenbestand.");
    if (p.kind !== "MEMBERSHIP" && p.recurring)
      issue(
        "Wiederkehrende Beiträge sind nur für Mitgliedschaften vorgesehen.",
      );
    if (
      p.status === "ACTIVE" &&
      !p.demo &&
      (p.taxRateBps === null || !p.taxLabel)
    )
      issue(
        "Vor Veröffentlichung bitte Steuerbehandlung und Preishinweis festlegen.",
      );
    if (
      p.kind === "MEMBERSHIP" &&
      p.status === "ACTIVE" &&
      (!p.membershipTerms ||
        !p.renewalInfo ||
        !p.cancellationInfo ||
        !p.termMonths)
    )
      issue(
        "Beitrag, Laufzeit, Mitgliedschafts-, Verlängerungs- und Beendigungsbedingungen vollständig ausfüllen.",
      );
    if (new Set(p.variants.map((v) => v.sku)).size !== p.variants.length)
      issue("Jede Variante benötigt eine eigene Artikelnummer.");
    if (
      p.containsAlcohol &&
      (!p.volumeMl || !p.abv || !p.legalProductInfo || !p.minimumAge)
    )
      issue(
        "Für Alkohol bitte fachlich geprüftes Mindestalter, Füllmenge, Alkoholgehalt und Pflichtangaben hinterlegen.",
      );
  });
export const settingsSchema = z.object({
  shopEnabled: z.boolean(),
  legalApproved: z.boolean(),
  allowDemoCheckout: z.boolean(),
  shippingEnabled: z.boolean(),
  shippingPrice: money,
  shippingTaxRateBps: z.number().int().min(0).max(10000),
  shippingLabel: z.string().max(500),
  pickupEnabled: z.boolean(),
  pickupInfo: z.string().max(3000),
  deliveryInfo: z.string().max(3000),
  contactEmail: z.union([z.email(), z.literal("")]),
  operatorName: z.string().max(200),
  operatorAddress: z.string().max(1000),
  ageVerificationReady: z.boolean(),
  ageVerificationInfo: z.string().max(3000),
});
export const pageSchema = z.object({
  imageAlt: z.string().max(300).optional(),
  eyebrow: z.string().max(150),
  title: z.string().min(1).max(160),
  accent: z.string().max(160),
  intro: z.string().max(1500),
  image: imageUrl.or(z.literal("")),
  sectionTitle: z.string().max(300),
  body: z.string().max(20000),
  values: z
    .array(z.object({ title: z.string().max(150), text: z.string().max(1500) }))
    .max(6),
  benefits: z
    .array(z.string().max(500))
    .max(20)
    .transform((values) => values.map((v) => v.trim()).filter(Boolean)),
  faq: z
    .array(
      z.object({
        question: z.string().min(1).max(500),
        answer: z.string().min(1).max(3000),
      }),
    )
    .max(30),
  gallery: z
    .array(z.object({ url: imageUrl, alt: z.string().min(1).max(300) }))
    .max(20),
});
export const legalSchema = z
  .object({
    title: z.string().min(1).max(200),
    body: z.string().min(10).max(100000),
    approved: z.boolean(),
    version: z.string().max(100),
  })
  .refine(
    (v) => !v.approved || v.version.length > 0,
    "Freigegebene Rechtstexte benötigen eine Versionsangabe.",
  );
