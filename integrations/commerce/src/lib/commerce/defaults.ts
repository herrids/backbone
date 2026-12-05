import { products } from "@/lib/design-system";
import type {
  CatalogProduct,
  PageContent,
  ShopSettings,
  LegalContent,
} from "./types";

export const defaultSettings: ShopSettings = {
  shopEnabled: false,
  legalApproved: false,
  allowDemoCheckout: false,
  shippingEnabled: false,
  shippingPrice: 0,
  shippingTaxRateBps: 0,
  shippingLabel: "",
  pickupEnabled: false,
  pickupInfo: "",
  deliveryInfo: "",
  contactEmail: "",
  operatorName: "",
  operatorAddress: "",
  ageVerificationReady: false,
  ageVerificationInfo: "",
};
const common = {
  kind: "PHYSICAL" as const,
  status: "ACTIVE" as const,
  featured: true,
  demo: true,
  trackStock: true,
  lowStockThreshold: 5,
  taxRateBps: null,
  taxLabel: "Beispielpreis · Steuerangaben noch nicht festgelegt",
  shippingInfo: "",
  containsAlcohol: false,
  minimumAge: null,
  volumeMl: null,
  abv: "",
  legalProductInfo: "",
  recurring: false,
  interval: "year",
  intervalCount: 1,
  termMonths: null,
  membershipTerms: "",
  renewalInfo: "",
  cancellationInfo: "",
  benefits: [],
  requiredFields: [],
  admissionPolicy: "manual",
};
export const demoProducts: CatalogProduct[] = products.map((product) => ({
  ...common,
  id: `demo-${product.id}`,
  slug:
    { shirt: "t-shirt", tote: "stoffbeutel", cap: "kappe" }[product.id] ??
    product.id,
  name: product.name,
  category: product.category,
  description: product.description,
  price: product.price,
  imageUrls: [],
  imageAlt: "",
  tone: product.tone ?? "cream",
  variants: (product.id === "shirt"
    ? ["XS", "S", "M", "L", "XL"]
    : ["Einheitsgröße"]
  ).map((name, index) => ({
    id: `demo-${product.id}-${index}`,
    name,
    sku: `DEMO-${product.id.toUpperCase()}-${index}`,
    price: null,
    stock: 12,
    reserved: 0,
    active: true,
  })),
}));
export const demoMembership: CatalogProduct = {
  ...common,
  id: "demo-membership",
  slug: "foerdermitgliedschaft",
  name: "Fördermitgliedschaft",
  category: "Mitgliedschaft",
  description:
    "Beispiel für eine Fördermitgliedschaft mit einmaligem oder regelmäßigem Beitrag.",
  kind: "MEMBERSHIP",
  price: 0,
  imageUrls: [],
  imageAlt: "",
  tone: "sage",
  trackStock: false,
  featured: false,
  taxLabel: "Mitgliedsbeitrag · Höhe und beitragsbezogene Angaben folgen",
  variants: [
    {
      id: "demo-membership-0",
      name: "Fördermitgliedschaft",
      sku: "DEMO-MEMBER",
      price: null,
      stock: 0,
      reserved: 0,
      active: true,
    },
  ],
};
export const defaultPages: Record<string, PageContent> = {
  home: {
    eyebrow: "",
    title: "Commerce",
    accent: "",
    intro:
      "Entdecke das Produktsortiment und die verfügbaren Mitgliedschaften.",
    image: "",
    sectionTitle: "",
    body: "",
    values: [],
    benefits: [],
    faq: [],
    gallery: [],
  },
  about: {
    eyebrow: "",
    title: "Über den Shop",
    accent: "",
    intro: "Hier findest du Informationen zum Shop und zum Anbieter.",
    image: "",
    sectionTitle: "",
    body: "",
    values: [],
    benefits: [],
    faq: [],
    gallery: [],
  },
  membership: {
    eyebrow: "",
    title: "Fördermitglied werden",
    accent: "",
    intro: "Hier findest du Informationen zu Beitrag, Laufzeit und Aufnahme.",
    image: "",
    sectionTitle: "",
    body: "",
    values: [],
    benefits: [],
    faq: [
      {
        question: "Wie werde ich Fördermitglied?",
        answer:
          "Sobald die Anmeldung geöffnet ist, kannst du hier einen Antrag stellen. Das geltende Aufnahmeverfahren wird vor Antragstellung angezeigt.",
      },
      {
        question: "Wie kann ich meine Mitgliedschaft beenden?",
        answer:
          "Die gültigen Beendigungsbedingungen werden bei der Antragstellung angezeigt. Anschließend erhältst du einen persönlichen Link zur Verwaltung.",
      },
    ],
    gallery: [],
  },
};
export const legalTitles: Record<string, string> = {
  impressum: "Impressum",
  datenschutz: "Datenschutzerklärung",
  widerruf: "Widerrufsbelehrung",
  versand: "Versand & Zahlung",
  agb: "Allgemeine Geschäftsbedingungen",
  mitgliedschaft: "Mitgliedschaftsbedingungen",
};
const legalPlaceholderBody =
  "Noch nicht veröffentlicht. Die verbindlichen Angaben werden vor dem Start ergänzt und rechtlich geprüft. Über diese Vorschau können noch keine verbindlichen Bestellungen oder Mitgliedschaften abgeschlossen werden.";

export function defaultLegal(slug: string): LegalContent {
  return {
    title: Object.hasOwn(legalTitles, slug)
      ? legalTitles[slug]
      : "Rechtliche Informationen",
    body: legalPlaceholderBody,
    approved: false,
    version: "",
  };
}
