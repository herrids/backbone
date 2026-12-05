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
  contactEmail: "gude@mapplwein.de",
  operatorName: "Mappl Streuobst e.V.",
  operatorAddress: "Eichendorffstraße 7\n65520 Bad Camberg",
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
export const demoProducts: CatalogProduct[] = products.map((p, index) => ({
  ...common,
  id: `demo-${p.id}`,
  slug: ["wiesen-shirt", "streuobst-beutel", "daheim-cap"][index],
  name: p.name,
  category: p.category,
  description: `${p.description}. Ein Entwurf für alle, die Mapplwein und unsere Streuobstwiesen im Taunus begleiten möchten. Illustration, Preis und Ausführung sind Beispieldaten und noch kein verbindliches Produktangebot.`,
  price: p.price,
  imageUrls: [p.image],
  imageAlt: p.imageAlt,
  tone: p.tone || "cream",
  variants: (index === 0 ? ["XS", "S", "M", "L", "XL"] : ["Einheitsgröße"]).map(
    (name, i) => ({
      id: `demo-${p.id}-${i}`,
      name,
      sku: `DEMO-${p.id.toUpperCase()}-${i}`,
      price: null,
      stock: 12,
      reserved: 0,
      active: true,
    }),
  ),
}));
export const demoMembership: CatalogProduct = {
  ...common,
  id: "demo-membership",
  slug: "foerdermitgliedschaft",
  name: "Cider Social Club · Fördermitgliedschaft",
  category: "Mappl Streuobst e.V.",
  description:
    "Werde Teil des Cider Social Club und unterstütze Mappl Streuobst e.V. bei der Pflege und Neupflanzung von Streuobstbäumen rund um Bad Camberg. Beitrag, Laufzeit und Aufnahmebedingungen werden vor dem Online-Start veröffentlicht.",
  kind: "MEMBERSHIP",
  price: 0,
  imageUrls: ["/images/streuobstwiese.jpg"],
  imageAlt: "Apfelbaum auf einer Wiese · Symbolbild",
  tone: "sage",
  trackStock: false,
  featured: false,
  taxLabel: "Mitgliedsbeitrag · Höhe und beitragsbezogene Angaben folgen",
  benefits: [
    "Streuobstwiesen rund um Bad Camberg erhalten",
    "Die Pflege alter Bäume und das Pflanzen junger Bäume unterstützen",
    "Die Apfelweinkultur im Taunus mittragen",
  ],
  variants: [
    {
      id: "demo-membership-0",
      name: "Cider Social Club",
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
    eyebrow: "Mapplwein · Bad Camberg im Taunus",
    title: "Gude bei Mapplwein.",
    accent: "Von hier. Für die Wiese.",
    intro:
      "Wir machen Apfelwein und kümmern uns um die Bäume dahinter. Als Mappl Streuobst e.V. pflegen wir Streuobstwiesen rund um Bad Camberg. Gemeinsam rausgehen, ernten und keltern – das ist Mapplwein.",
    image: "/images/streuobstwiese.jpg",
    sectionTitle: "Unsere Wurzeln liegen im Taunus.",
    body: "Hinter Mapplwein steht Mappl Streuobst e.V. aus Bad Camberg. Wir erhalten alte Obstbäume, pflanzen neue und verarbeiten die Ernte zu Apfelwein. So bleibt die Streuobstwiese ein lebendiger Ort – für uns und für die Tiere und Pflanzen, die dort zu Hause sind.",
    values: [
      {
        title: "Wiesen pflegen",
        text: "Alte Bäume erhalten, junge Bäume pflanzen und schützen.",
      },
      {
        title: "Apfelwein keltern",
        text: "Äpfel aus der Region, gemeinsam gelesen und verarbeitet.",
      },
      {
        title: "Gemeinschaft",
        text: "Freundschaft, gemeinsame Arbeit und ein Glas Mapplwein.",
      },
    ],
    benefits: [],
    faq: [],
    gallery: [],
  },
  about: {
    eyebrow: "Mappl Streuobst e.V.",
    title: "Fünf Freunde.",
    accent: "Eine Wiese. Viel vor.",
    intro:
      "Martin, Aaron, Paul, Philipp und Leon: Aus unseren Anfangsbuchstaben wurde Mappl. Aus der gemeinsamen Begeisterung für Apfelwein wurde ein Verein, der sich um die Streuobstwiesen seiner Heimat kümmert.",
    image: "/images/streuobstwiese.jpg",
    sectionTitle: "Von Bad Camberg auf die Wiese.",
    body: "Wir sind Mappl Streuobst e.V. aus Bad Camberg im Taunus. Mapplwein ist unsere Marke für das, was aus unserer Ernte entsteht. 2022 haben wir unseren ersten Apfelwein gekeltert – mit Äpfeln aus Bad Camberg und Würges.\n\nUnsere Arbeit beginnt lange vor dem Keltern. Wir beleben eine über Jahre vernachlässigte Streuobstwiese wieder, pflegen die Altbäume und pflanzen nach. Zu den jungen Bäumen gehören Boskoop, Brettacher, Kaiser Wilhelm, Bohnapfel und Gravensteiner. Damit sie auf der beweideten Fläche anwachsen können, brauchen sie besonderen Schutz.\n\nWas wir dabei lernen, geben wir weiter: vom Baumschnitt bis zu den Daten unserer Apfelweinjahrgänge. Auch Kunst und Kultur gehören zum Vereinsleben. Im Cider Social Club kannst du diese Arbeit als Fördermitglied unterstützen.",
    values: [
      {
        title: "Streuobst erhalten.",
        text: "Wir pflegen alte Obstbäume und schaffen mit Nachpflanzungen die Grundlage für kommende Ernten.",
      },
      {
        title: "Wissen weitergeben.",
        text: "Wir teilen Erfahrungen zur Baumpflege und machen unsere Jahrgänge mit Sorten, Mostgewicht und Säure nachvollziehbar.",
      },
      {
        title: "Zusammen etwas bewegen.",
        text: "Auf der Wiese, beim Keltern und in Kunst und Kultur bringen wir Menschen aus der Region zusammen.",
      },
    ],
    benefits: [],
    faq: [],
    gallery: [],
  },
  membership: {
    eyebrow: "Cider Social Club",
    title: "Zusammen wächst",
    accent: "mehr.",
    intro:
      "Werde Teil des Cider Social Club. Mit deiner Fördermitgliedschaft bei Mappl Streuobst e.V. hilfst du, die Streuobstwiesen rund um Bad Camberg zu erhalten und unsere Apfelweinkultur weiterzutragen.",
    image: "/images/streuobstwiese.jpg",
    sectionTitle: "Dein Beitrag bleibt auf der Wiese.",
    body: "Alte Bäume brauchen Pflege, junge Bäume einen guten Start. Im Cider Social Club unterstützt du die Arbeit von Mappl Streuobst e.V.: den Erhalt unserer Streuobstwiesen, Nachpflanzungen und das Wissen rund um den Apfelwein. Der Club ist unser Angebot für Fördermitglieder – getragen vom Verein aus Bad Camberg.",
    values: [],
    benefits: [...demoMembership.benefits],
    faq: [
      {
        question: "Wer steckt hinter dem Cider Social Club?",
        answer:
          "Der Cider Social Club ist das Mitgliedschaftsangebot von Mappl Streuobst e.V. aus Bad Camberg im Taunus. Mapplwein ist unsere Marke. Mit deiner Fördermitgliedschaft unterstützt du den Verein und seine Streuobstarbeit.",
      },
      {
        question: "Was unterstützt mein Beitrag?",
        answer:
          "Dein Beitrag unterstützt die Pflege der Streuobstwiesen, den Erhalt alter Bäume, Nachpflanzungen und den Schutz junger Obstbäume. Dazu kommt die Weitergabe von Wissen rund um Baumpflege und Apfelwein.",
      },
      {
        question: "Wie werde ich Fördermitglied?",
        answer:
          "Sobald die Online-Anmeldung geöffnet ist, kannst du hier die Fördermitgliedschaft im Cider Social Club beantragen. Zahlung und Aufnahme bei Mappl Streuobst e.V. werden getrennt bearbeitet. Das geltende Aufnahmeverfahren wird vor Antragstellung angezeigt. Bis dahin erreichst du uns unter gude@mapplwein.de.",
      },
      {
        question: "Wie hoch ist der Beitrag?",
        answer:
          "Der Beitrag sowie Laufzeit und mögliche Verlängerungen werden vor der Freischaltung veröffentlicht.",
      },
      {
        question: "Wie kann ich meine Mitgliedschaft beenden?",
        answer:
          "Die gültigen Beendigungsbedingungen werden vor Antragstellung angezeigt. Nach dem Antrag erhältst du einen persönlichen Link zur Verwaltung.",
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
export const legalPlaceholderBody =
  "Noch nicht veröffentlicht. Die verbindlichen Angaben werden vor dem Start ergänzt und rechtlich geprüft. Über diese Vorschau können noch keine verbindlichen Bestellungen oder Mitgliedschaften abgeschlossen werden.";

// Vereins- und Kontaktdaten: https://mapplwein.de/impressum/
const impressumBody = `Angaben zum Anbieter

Mappl Streuobst Anbau e.V.
Eichendorffstraße 7
65520 Bad Camberg

Vertreten durch
Aaron Grzesista (1. Vorsitzender)
Paul Hoske (2. Vorsitzender)

Kontakt
E-Mail: gude@mapplwein.de

Verantwortlich für den Inhalt
Leon Gregori
Eichendorffstraße 7
65520 Bad Camberg
E-Mail: leon@mapplwein.de

Haftungsausschluss
Wir prüfen und aktualisieren die Informationen auf dieser Website sorgfältig. Eine Gewähr für vollständige, richtige und aktuelle Angaben können wir dennoch nicht übernehmen. Für verlinkte externe Inhalte sind die jeweiligen Betreiber verantwortlich.

Urheberrecht
Die hier veröffentlichten Inhalte und Werke sind nach deutschem Urheberrecht geschützt. Nutzungen, die über die gesetzlichen Erlaubnisse hinausgehen, erfordern die schriftliche Zustimmung der jeweiligen Urheber.

Datenschutz
Informationen zur Verarbeitung personenbezogener Daten findest du in unserer Datenschutzerklärung.`;

export function defaultLegal(slug: string): LegalContent {
  return {
    title: Object.hasOwn(legalTitles, slug)
      ? legalTitles[slug]
      : "Rechtliche Informationen",
    body: slug === "impressum" ? impressumBody : legalPlaceholderBody,
    approved: false,
    version: "",
  };
}
