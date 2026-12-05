import { blockOf, pageOf, safeOrigin, siteOf } from "./model.js";
import type { Block, Entry, Site } from "./model.js";
import { classOccurrences } from "./beyond-schedule.js";
import type { ImportedException, ImportedSeries } from "./beyond-schedule.js";

interface Backup {
  texts?: Record<string, unknown>;
  settings?: Record<string, unknown>;
  aboutGallery?: unknown[];
  workshopGallery?: unknown[];
  faqs?: unknown[];
  workshops?: unknown[];
  series?: unknown[];
  exceptions?: unknown[];
  mediaPresentation?: Record<string, unknown>;
}

/** Maps editorial backups to editable sections. Endpoint and asset hosting stay with the host. */
export function importBeyond(value: unknown, name: string, themeId: string, mediaOrigin: string): Site {
  const snapshot = value as { content?: Backup } | null;
  const data = (snapshot?.content ?? snapshot) as Backup | null;
  if (!data || !data.texts || typeof data.texts.heroTitle !== "string") {
    throw new Error("Die Datei enthält keine Beyond-the-Pose-Redaktionssicherung.");
  }
  const site = siteOf(name, themeId);
  const base = safeOrigin(mediaOrigin);
  const string = (source: unknown) => typeof source === "string" ? source : "";
  const text = (key: string) => string(data.texts?.[key]);
  const setting = (key: string) => string(data.settings?.[key]);
  const url = (source: unknown) => {
    const path = string(source);
    if (/^https:\/\//i.test(path)) return path;
    return base && /^\/(?!\/)/.test(path) ? `${base}${path}` : "";
  };
  const gallery = (source: unknown[] | undefined, title: string) => blockOf("gallery", {
    title,
    entries: (Array.isArray(source) ? source : []).flatMap(row => {
      const item = row as Record<string, unknown> | null;
      const image = url(item?.src);
      if (!image || item?.active === false) return [];
      return [{ id: crypto.randomUUID(), title: "", text: string(item?.caption), alt: string(item?.alt), image }];
    }),
  });
  const entries = (source: unknown[] | undefined, keys: string[], body: string[]): Entry[] =>
    (Array.isArray(source) ? source : []).flatMap(row => {
      const item = row as Record<string, unknown> | null;
      const title = keys.map(key => string(item?.[key])).find(Boolean) || "";
      if (!title || item?.active === false || item?.published === false) return [];
      return [{ id: crypto.randomUUID(), title, text: body.map(key => string(item?.[key])).filter(Boolean).join(" · ") }];
    });
  const copyGroups = (prefix: string): Block[] => {
    const lines = Object.entries(data.texts ?? {}).filter(([key, line]) => key.startsWith(prefix) && typeof line === "string" && line.trim())
      .sort(([a], [b]) => Number(a.slice(prefix.length)) - Number(b.slice(prefix.length)));
    return lines.length ? [blockOf("text", { title: "Weitere Inhalte", text: lines.map(([, line]) => line).join("\n\n") })] : [];
  };

  const crop = (key: string) => {
    const item = data.mediaPresentation?.[key] as { x?: number; y?: number; fit?: string; alt?: string } | undefined;
    if (!item) return {};
    return {
      alt: string(item.alt),
      crop: {
        x: Number.isFinite(item.x) ? Math.min(100, Math.max(0, item.x!)) : 50,
        y: Number.isFinite(item.y) ? Math.min(100, Math.max(0, item.y!)) : 50,
        fit: item.fit === "contain" ? "contain" as const : "cover" as const,
      },
    };
  };
  const recurring = (Array.isArray(data.series) ? data.series : []).filter((row): row is ImportedSeries => {
    const item = row as Partial<ImportedSeries> | null;
    return item !== null && typeof item === "object" && typeof item.id === "string" && typeof item.title === "string"
      && typeof item.start === "string" && typeof item.weekday !== "undefined" && item.published === true;
  });
  const exceptions = (Array.isArray(data.exceptions) ? data.exceptions : []).filter((row): row is ImportedException => {
    const item = row as Partial<ImportedException> | null;
    return item !== null && typeof item === "object" && typeof item.seriesId === "string" && typeof item.date === "string";
  });
  const classes = classOccurrences(recurring, exceptions)
    .map(item => ({
      id: crypto.randomUUID(), title: item.title,
      text: [item.date, [item.start, item.end].filter(Boolean).join("–"), item.location,
        item.status === "cancelled" ? "Abgesagt" : item.note].filter(Boolean).join(" · "),
    }));

  site.logo = url(setting("logoImage"));
  site.pages = [
    pageOf("Startseite", "", [
      blockOf("hero", { title: text("heroTitle"), text: text("heroSubtitle") || text("intro"), image: url(setting("heroImage")), ...crop("heroImage") }),
      blockOf("image", { title: "Über mich", text: text("aboutTeaser"), image: url(setting("aboutImage")), link: "/ueber-mich/", linkLabel: "Mehr erfahren" }),
      ...(text("newsletter") ? [blockOf("newsletter", { text: text("newsletter") })] : []),
      ...copyGroups("homeCopy"),
    ]),
    pageOf("Yoga trifft Psychologie", "yoga-trifft-psychologie", [
      blockOf("hero", { title: "Yoga trifft Psychologie", text: text("workshopDescription"), image: url(setting("workshopImage")), ...crop("workshopImage") }),
      blockOf("schedule", { entries: entries(data.workshops, ["title", "name"], ["start", "date", "location", "description"]) }),
      gallery(data.workshopGallery, "Workshop-Galerie"),
      ...copyGroups("workshopsCopy"),
    ]),
    pageOf("Klassen", "klassen", [
      blockOf("hero", { title: "Klassen", text: text("classDescription"), image: url(setting("classImage")), ...crop("classImage") }),
      blockOf("text", { title: "Die Praxis", text: text("classPractice") }),
      blockOf("schedule", { entries: classes }),
      blockOf("faq", { entries: entries(data.faqs, ["question", "title"], ["answer", "text"]) }),
      ...copyGroups("classesCopy"),
    ]),
    pageOf("Über mich", "ueber-mich", [
      blockOf("hero", { title: "Über mich", text: text("aboutStory"), image: url(setting("aboutImage")) }),
      blockOf("text", { title: "Qualifikationen", text: text("qualifications") }),
      gallery(data.aboutGallery, "Galerie"),
      ...copyGroups("aboutCopy"),
    ]),
    pageOf("Private Stunden", "private-stunden", [
      blockOf("hero", { title: "Private Stunden", image: url(setting("detailImage")) }),
      ...copyGroups("privateCopy"),
    ]),
    pageOf("Kontakt", "kontakt", [
      blockOf("contact", { title: "Kontakt", link: setting("email") ? `mailto:${setting("email")}` : "" }),
      ...copyGroups("contactCopy"),
    ]),
    ...([["Impressum", "impressum"], ["Datenschutz", "privacy"]] as const).map(([title, key]) => ({
      ...pageOf(title, key === "privacy" ? "datenschutz" : key, [blockOf("text", { title, text: setting(key) })]),
      navigation: false, footerNavigation: true,
    })),
  ];
  return site;
}
