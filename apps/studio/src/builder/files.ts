import { strToU8, zip } from "fflate";
import { mediaDataPattern, renderPage, safeOrigin, slugOf, visibleBlocks, websiteCss } from "@site-backbone/builder";
import type { Project, Site } from "@site-backbone/builder";
import { hydrateCatalog } from "@site-backbone/builder";

export function download(blob: Blob, name: string) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

export function saveProject(project: Project) {
  download(new Blob([JSON.stringify(project, null, 2)], { type: "application/json" }), "website-backbone.json");
}

const extensions: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif",
  "image/gif": "gif", "video/mp4": "mp4", "video/webm": "webm",
};

export async function readMedia(file: File) {
  const max = file.type.startsWith("video/") ? 24 : 8;
  if (!Object.hasOwn(extensions, file.type) || !file.size || file.size > max * 1024 * 1024) {
    throw new Error("Wähle ein Bild bis 8 MiB oder ein MP4/WebM bis 24 MiB.");
  }
  const bytes = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.slice(start, end));
  const signature: Record<string, boolean> = {
    "image/jpeg": bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
    "image/png": bytes[0] === 137 && ascii(1, 4) === "PNG" && bytes[4] === 13 && bytes[5] === 10,
    "image/webp": ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP",
    "image/avif": ascii(4, 8) === "ftyp" && /avif|avis/.test(ascii(8, 32)),
    "image/gif": ["GIF87a", "GIF89a"].includes(ascii(0, 6)),
    "video/mp4": ascii(4, 8) === "ftyp",
    "video/webm": bytes[0] === 26 && bytes[1] === 69 && bytes[2] === 223 && bytes[3] === 163,
  };
  if (!signature[file.type]) throw new Error("Dateityp und Dateiinhalt stimmen nicht überein.");
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result)), { once: true });
    reader.addEventListener("error", () => reject(new Error("Datei konnte nicht gelesen werden.")), { once: true });
    reader.readAsDataURL(file);
  });
  return { id: crypto.randomUUID(), name: file.name, mime: file.type, data };
}

export async function exportSite(site: Site, theme: Project["systems"][number]) {
  const archive: Record<string, Uint8Array> = { "assets/site.css": strToU8(websiteCss) };
  const referenced = new Set([site.logo, ...site.pages.flatMap(page =>
    visibleBlocks(site, page).flatMap(block => [block.image, ...block.entries.map(entry => entry.image || "")]))]);
  for (const media of site.media) {
    if (!referenced.has(media.id) || !Object.hasOwn(extensions, media.mime) || !mediaDataPattern.test(media.data)) continue;
    const filename = `assets/${media.id}.${extensions[media.mime]}`;
    archive[filename] = Uint8Array.from(atob(media.data.slice(media.data.indexOf(",") + 1)), char => char.charCodeAt(0));
  }
  const samples = new Map<string, string>();
  await Promise.all([...referenced].filter(id => ["/examples/coast.webp", "/examples/practice.webp"].includes(id)).map(async id => {
    const response = await fetch(id);
    if (!response.ok) throw new Error("Ein Beispielbild konnte nicht geladen werden.");
    const path = `assets/${id.split("/").at(-1)}`;
    archive[path] = new Uint8Array(await response.arrayBuffer());
    samples.set(id, path);
  }));

  const withShop = site.shop.enabled && Boolean(safeOrigin(site.shop.origin));
  if (withShop) archive["assets/shop.js"] = strToU8(`(${hydrateCatalog.toString()})(document);`);

  for (const page of site.pages) {
    const prefix = page.slug ? "../" : "./";
    const mediaPaths = Object.fromEntries([
      ...site.media.map(media => {
        const path = `assets/${media.id}.${extensions[media.mime]}`;
        return [media.id, Object.hasOwn(archive, path) ? prefix + path : ""];
      }),
      ...[...samples].map(([id, path]) => [id, prefix + path]),
    ]);
    const html = renderPage(site, page, theme, {
      mediaPaths, stylesheet: prefix + "assets/site.css", shopScript: withShop ? prefix + "assets/shop.js" : undefined,
    });
    archive[page.slug ? `${page.slug}/index.html` : "index.html"] = strToU8(html);
  }
  const bytes = await new Promise<Uint8Array>((resolve, reject) =>
    zip(archive, { level: 1 }, (error, zipped) => error ? reject(error) : resolve(zipped)));
  const body = Uint8Array.from(bytes).buffer;
  download(new Blob([body], { type: "application/zip" }), `${slugOf(site.name) || "website"}.zip`);
}
