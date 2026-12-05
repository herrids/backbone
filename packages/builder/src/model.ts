import { designVariables } from "@site-backbone/core";
import type { DesignSystem } from "@site-backbone/core";

export const blockLabels = {
  hero: "Hero", text: "Text", image: "Bild & Text", video: "Video",
  features: "Leistungen", gallery: "Galerie", quote: "Zitat", faq: "FAQ",
  cta: "Aufruf", contact: "Kontakt", newsletter: "Newsletter", schedule: "Termine",
  productGrid: "Produktraster", productFeature: "Einzelprodukt",
} as const;
export type BlockType = keyof typeof blockLabels;
export type Appearance = "light" | "surface" | "accent";
export type Layout = "split" | "center" | "reverse";

export interface Entry {
  id: string;
  title: string;
  text: string;
  image?: string;
  alt?: string;
  link?: string;
}
export interface Block {
  id: string;
  type: BlockType;
  eyebrow: string;
  title: string;
  text: string;
  image: string;
  alt: string;
  link: string;
  linkLabel: string;
  appearance: Appearance;
  layout: Layout;
  hidden: boolean;
  entries: Entry[];
  product: string;
  crop?: { fit: "cover" | "contain"; x: number; y: number };
}
export interface Page {
  id: string;
  slug: string;
  title: string;
  description: string;
  navigation: boolean;
  footerNavigation?: boolean;
  blocks: Block[];
}
export interface Media {
  id: string;
  name: string;
  mime: string;
  data: string;
}
export interface Site {
  id: string;
  name: string;
  designSystemId: string;
  pages: Page[];
  media: Media[];
  logo: string;
  footer: string;
  shop: { enabled: boolean; origin: string };
}
export interface Project {
  version: 2;
  systems: DesignSystem[];
  sites: Site[];
  published: Record<string, { site: Site; theme: DesignSystem; at: string }>;
}

const blockDefaults: Record<BlockType, { title: string; text?: string; entries?: Omit<Entry, "id">[] }> = {
  hero: { title: "Deine nächste Idee.", text: "Hier beginnt deine neue Website." },
  text: { title: "Überschrift", text: "Schreibe hier deinen Text. Mit **Fettdruck** und *Kursivschrift* kannst du Akzente setzen." },
  image: { title: "Bild & Text", text: "Erzähle die Geschichte hinter diesem Bild." },
  video: { title: "Video", text: "Ergänze einen kurzen Kontext zum Video." },
  features: { title: "Unser Angebot", entries: [
    { title: "Erstes Angebot", text: "Beschreibe dein Angebot." },
    { title: "Zweites Angebot", text: "Ergänze ein weiteres Angebot." },
  ] },
  gallery: { title: "Galerie" },
  quote: { title: "Ein Gedanke, der bleibt.", text: "Name oder Quelle" },
  faq: { title: "Häufige Fragen", entries: [{ title: "Wie funktioniert das?", text: "Schreibe hier deine Antwort." }] },
  cta: { title: "Lass uns sprechen.", text: "Wir freuen uns auf deine Nachricht." },
  contact: { title: "Kontakt", text: "Wie können wir dir helfen?" },
  newsletter: { title: "Neuigkeiten per E-Mail", text: "Erfahre, was als Nächstes ansteht." },
  schedule: { title: "Termine", entries: [{ title: "Nächster Termin", text: "Datum, Uhrzeit und Ort" }] },
  productGrid: { title: "Unsere Produkte" },
  productFeature: { title: "Produkt im Fokus" },
};

export function blockOf(type: BlockType, values: Partial<Omit<Block, "type" | "id">> = {}): Block {
  const { title, text = "", entries = [] } = blockDefaults[type];
  return {
    id: crypto.randomUUID(), type, title, text, eyebrow: "", image: "", alt: "",
    link: "", linkLabel: "", appearance: type === "cta" ? "accent" : "light",
    layout: "split", product: "", hidden: false,
    entries: entries.map(entry => ({ ...entry, id: crypto.randomUUID() })),
    ...values,
  };
}

export function pageOf(title: string, slug: string, blocks: Block[] = []): Page {
  return { id: crypto.randomUUID(), title, slug, description: "", navigation: true, blocks };
}

export function siteOf(name: string, designSystemId: string): Site {
  return {
    id: crypto.randomUUID(), name, designSystemId, logo: "", footer: "",
    pages: [pageOf("Startseite", "", [blockOf("hero", { title: name })])], media: [],
    shop: { enabled: false, origin: "" },
  };
}

export function slugOf(value: string) {
  return value.toLowerCase()
    .replaceAll("ä", "ae").replaceAll("ö", "oe").replaceAll("ü", "ue").replaceAll("ß", "ss")
    .normalize("NFKD").replace(/\p{Mark}/gu, "").replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/g, "");
}

export function isShopBlock(type: BlockType) {
  return type === "productGrid" || type === "productFeature";
}

export function safeOrigin(value: string): string {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password &&
      url.pathname === "/" && !url.search && !url.hash ? url.origin : "";
  } catch {
    return "";
  }
}

export function safeHref(value: string): boolean {
  if (typeof value !== "string" || /[\s\\\u0000-\u001f]/u.test(value)) return false;
  return /^#[\w-]+$/.test(value) || /^mailto:[^@?&]+@[^@?&]+(?:\?.*)?$/.test(value)
    || /^https:\/\/[^/]/i.test(value)
    || (/^\/(?!\/)/.test(value) && !/(^|\/)\.{1,2}(?:\/|[?#]|$)|%(?:2f|5c|2e)/i.test(value));
}

const mimePattern = "image\\/(?:png|jpeg|webp|avif|gif)|video\\/(?:mp4|webm)";
export const mediaDataPattern = new RegExp(`^data:(${mimePattern});base64,[A-Za-z0-9+/]+={0,2}$`);

function record(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}
function textFields(object: Record<string, unknown>, fields: string[]) {
  return fields.every(key => typeof object[key] === "string" && object[key].length <= 100_000);
}
function uniqueIds(items: { id: string }[]) {
  return new Set(items.map(item => item.id)).size === items.length
    && items.every(item => /^[a-z\d][a-z\d-]{0,80}$/i.test(item.id));
}
function validEntry(value: unknown): value is Entry {
  return record(value) && textFields(value, ["id", "title", "text"])
    && ["image", "alt", "link"].every(key => value[key] === undefined || typeof value[key] === "string");
}
function validBlock(value: unknown): value is Block {
  return record(value) && textFields(value, ["id", "type", "eyebrow", "title", "text", "image", "alt", "link", "linkLabel", "product"])
    && Object.hasOwn(blockLabels, String(value.type))
    && ["light", "surface", "accent"].includes(String(value.appearance))
    && ["split", "center", "reverse"].includes(String(value.layout))
    && (value.crop === undefined || (record(value.crop)
      && ["cover", "contain"].includes(String(value.crop.fit)) && [value.crop.x, value.crop.y]
        .every(position => typeof position === "number" && Number.isFinite(position) && position >= 0 && position <= 100)))
    && typeof value.hidden === "boolean" && Array.isArray(value.entries)
    && value.entries.every(validEntry) && uniqueIds(value.entries);
}
function validPage(value: unknown): value is Page {
  return record(value) && textFields(value, ["id", "slug", "title", "description"])
    && slugOf(String(value.slug)) === value.slug
    && (value.footerNavigation === undefined || typeof value.footerNavigation === "boolean")
    && typeof value.navigation === "boolean" && Array.isArray(value.blocks)
    && value.blocks.every(validBlock) && uniqueIds(value.blocks);
}
function validMedia(value: unknown): value is Media {
  return record(value) && textFields(value, ["id", "name", "mime"]) && typeof value.data === "string"
    && value.data.length <= 34_000_000 && value.data.startsWith(`data:${value.mime};`)
    && mediaDataPattern.test(value.data);
}
function validSite(value: unknown, systems: DesignSystem[]): value is Site {
  return record(value) && textFields(value, ["id", "name", "designSystemId", "logo", "footer"])
    && systems.some(system => system.id === value.designSystemId)
    && Array.isArray(value.pages) && value.pages.length > 0 && value.pages.every(validPage)
    && value.pages.some(page => page.slug === "") && uniqueIds(value.pages)
    && new Set(value.pages.map(page => page.slug)).size === value.pages.length
    && Array.isArray(value.media) && value.media.every(validMedia) && uniqueIds(value.media)
    && record(value.shop) && typeof value.shop.enabled === "boolean" && typeof value.shop.origin === "string"
    && (value.shop.origin === "" || safeOrigin(value.shop.origin) === value.shop.origin);
}

function validSystem(value: unknown): value is DesignSystem {
  if (!record(value) || !textFields(value, ["name", "id"])
    || !record(value.colors) || !record(value.typography)) return false;
  try {
    designVariables(value as unknown as DesignSystem);
    return true;
  } catch {
    return false;
  }
}

export function readProject(value: unknown): Project {
  if (!record(value) || value.version !== 2 || !Array.isArray(value.systems) || !value.systems.length
    || !value.systems.every(validSystem) || !uniqueIds(value.systems)
    || !Array.isArray(value.sites) || !value.sites.length
    || !value.sites.every(site => validSite(site, value.systems as DesignSystem[])) || !uniqueIds(value.sites)
    || !record(value.published)) {
    throw new Error("Die Datei enthält kein gültiges Backbone-Projekt.");
  }
  for (const [id, snapshot] of Object.entries(value.published)) {
    if (!record(snapshot) || !validSystem(snapshot.theme)
      || !validSite(snapshot.site, [snapshot.theme]) || snapshot.site.id !== id
      || typeof snapshot.at !== "string" || !Number.isFinite(Date.parse(snapshot.at))) {
      throw new Error("Ungültiger veröffentlichter Stand.");
    }
  }
  return value as unknown as Project;
}
