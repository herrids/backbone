import { designVariables } from "@site-backbone/core";
import type { DesignSystem } from "@site-backbone/core";
import type { Block, Page, Site } from "./model.js";
import { blockLabels, isShopBlock, mediaDataPattern, safeHref, safeOrigin } from "./model.js";
import { richHtml } from "./rich-text.js";

export interface RenderOptions {
  editor?: boolean;
  preview?: boolean;
  stylesheet?: string;
  shopScript?: string;
  mediaPaths?: Record<string, string>;
}

const escape = (value: string) => value.replace(/[&<>"']/g, char => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]!
));

export function relativePath(page: Page, destination: string) {
  const match = destination.match(/^([^?#]*)(.*)$/);
  const path = (match?.[1] ?? "").replace(/^\//, "").replace(/\/$/, "");
  const suffix = match?.[2] ?? "";
  return `${page.slug ? "../" : "./"}${path ? `${path}/` : ""}${suffix}`;
}

function mediaUrl(site: Site, value: string, options: RenderOptions): string {
  if (options.mediaPaths && Object.hasOwn(options.mediaPaths, value)) return options.mediaPaths[value];
  const entry = site.media.find(asset => asset.id === value);
  if (entry && mediaDataPattern.test(entry.data)) return entry.data;
  if ((options.editor || options.preview) && value.startsWith("/examples/") && safeHref(value)) return value;
  return /^https:\/\//i.test(value) && safeHref(value) ? value : "";
}

export const websiteCss = `
*{box-sizing:border-box}body{margin:0;color:var(--site-text);background:var(--site-background);font:16px/1.65 var(--site-font-body);overflow-wrap:anywhere}a{color:inherit}img,video{max-width:100%;display:block}
[hidden]{display:none!important}.web-nav,.web-footer{display:flex;justify-content:space-between;align-items:center;gap:14px 28px;flex-wrap:wrap;padding:16px clamp(18px,5vw,68px);background:var(--site-surface)}
.web-nav{border-bottom:1px solid color-mix(in srgb,var(--site-text) 14%,transparent)}.web-nav img{max-height:44px;width:auto}.web-nav nav{display:flex;gap:14px;flex-wrap:wrap}.web-nav a{text-decoration:none}.web-nav a[aria-current]{text-decoration:underline;text-underline-offset:5px}.web-footer nav{display:flex;gap:12px;flex-wrap:wrap}.web-footer{font-size:.875rem;border-top:1px solid color-mix(in srgb,var(--site-text) 14%,transparent)}
.web-block{padding:clamp(34px,6.8vw,95px) clamp(18px,5vw,68px);position:relative}.web-block[data-surface=surface]{background:var(--site-surface)}.web-block[data-surface=accent]{background:var(--site-accent);color:var(--site-on-accent)}
.web-inner{max-width:1240px;margin:auto}.web-block[data-layout=center] .web-inner{text-align:center}.web-block[data-layout=center] p{margin-inline:auto}.web-block[data-layout=center] .web-visual{margin:26px auto 0}.web-block[data-layout=center] .web-form{margin-inline:auto}
.web-split{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;gap:clamp(18px,4vw,60px)}.web-block[data-layout=reverse] .web-visual{order:-1}
h1,h2,h3,p,figure,blockquote{margin:0}h1,h2,h3{font-family:var(--site-font-heading);font-weight:500;line-height:1.04;letter-spacing:-.043em}h1{font-size:clamp(2.6rem,6.3vw,6.3rem)}h2{font-size:clamp(2rem,4vw,4rem)}h3{font-size:clamp(1.25rem,2.4vw,2rem)}
.web-eyebrow{display:block;font:600 .75rem/1.3 var(--site-font-body);letter-spacing:.13em;text-transform:uppercase;margin-bottom:12px}.web-block p{margin-top:var(--site-spacing);max-width:64ch}.web-block:not([data-surface=accent]) .web-description,.web-block:not([data-surface=accent]) figcaption{color:var(--site-muted)}
.web-visual img,.web-visual video{width:100%;border-radius:var(--site-radius)}.web-hero img,.web-image img{aspect-ratio:4/3;object-fit:cover}.web-visual video{aspect-ratio:16/9;background:#171916}.web-fallback{height:235px;display:grid;place-items:center;background:color-mix(in srgb,var(--site-accent) 9%,var(--site-background));border:1px dashed color-mix(in srgb,var(--site-text) 30%,transparent);border-radius:var(--site-radius)}
.web-button,.web-form button{display:inline-block;background:var(--site-accent);color:var(--site-on-accent);margin-top:calc(var(--site-spacing) * 1.3);padding:10px 19px;text-decoration:none;border:0;border-radius:var(--site-radius);font:600 .9rem var(--site-font-body);cursor:pointer}
[data-surface=accent] .web-button,[data-surface=accent] .web-form button{background:var(--site-on-accent);color:var(--site-accent)}
.web-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:var(--site-spacing);margin-top:calc(var(--site-spacing) * 1.6);text-align:left}
.web-grid article,.web-grid figure{padding:var(--site-spacing);border:1px solid currentColor;border-color:color-mix(in srgb,currentColor 22%,transparent);border-radius:var(--site-radius)}
.web-grid img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:var(--site-radius);margin-bottom:var(--site-spacing)}.web-grid a{display:inline-block;margin-top:8px}.web-grid figcaption{font-size:.875rem}.web-shop article img{aspect-ratio:1.3}
.web-faq,.web-schedule{display:grid;gap:10px;margin-top:var(--site-spacing);text-align:left}.web-faq details,.web-schedule article{padding:15px 0;border-bottom:1px solid color-mix(in srgb,currentColor 24%,transparent)}
.web-faq summary{font-weight:650;cursor:pointer}.web-quote h2::before{content:"„"}.web-quote h2::after{content:"“"}
.web-form{display:grid;max-width:520px;gap:12px;margin-top:22px;text-align:left}.web-form label{display:grid;gap:4px}.web-form input,.web-form textarea{font:inherit;padding:9px;border:1px solid #838883;border-radius:var(--site-radius);width:100%}.web-form button{justify-self:start;margin-top:2px}
.web-empty{padding:35px}.web-product-state{font-size:.9rem}
@media (max-width:650px){.web-split{grid-template-columns:1fr}.web-block[data-layout=reverse] .web-visual{order:0}.web-hero img,.web-image img{aspect-ratio:16/11}}
`;

function renderBlock(site: Site, page: Page, block: Block, options: RenderOptions, primary: boolean) {
  const href = (value: string) => escape(value.startsWith("/") ? relativePath(page, value) : value);
  const button = (label: string, link: string) => label && safeHref(link)
    ? `<a class="web-button" href="${href(link)}">${escape(label)}</a>` : "";
  const img = (value: string, alt: string, crop?: Block["crop"]) => {
    const src = mediaUrl(site, value, options);
    const sizing = crop && (crop.fit === "cover" || crop.fit === "contain") && [crop.x, crop.y].every(position =>
      Number.isFinite(position) && position >= 0 && position <= 100)
      ? ` style="object-fit:${crop.fit};object-position:${crop.x}% ${crop.y}%"` : "";
    return src ? `<img${sizing} src="${escape(src)}" alt="${escape(alt)}"${primary ? "" : ' loading="lazy"'}>` : "";
  };
  const tag = primary ? "h1" : "h2";
  const heading = block.title ? `<${tag} data-field="title">${richHtml(block.title)}</${tag}>` : "";
  const text = block.text ? `<p class="web-description" data-field="text">${richHtml(block.text)}</p>` : "";
  const action = button(block.linkLabel, block.link);
  const copy = `${block.eyebrow ? `<span class="web-eyebrow">${escape(block.eyebrow)}</span>` : ""}${heading}${text}${action}`;
  let inner = copy;

  switch (block.type) {
    case "hero":
    case "image":
    case "video": {
      const media = block.type === "video"
        ? (mediaUrl(site, block.image, options) ? `<video controls preload="metadata" aria-label="${escape(block.alt || block.title)}" src="${escape(mediaUrl(site, block.image, options))}"></video>` : "")
        : img(block.image, block.alt, block.crop);
      const visual = media || (options.editor && block.type !== "hero" ? '<div class="web-fallback">Medium auswählen</div>' : "");
      inner = visual
        ? `<div${block.layout === "center" ? "" : ' class="web-split"'}><div>${copy}</div><div class="web-visual">${visual}</div></div>`
        : copy;
      break;
    }
    case "features":
    case "gallery":
    case "faq":
    case "schedule": {
      const entries = block.entries.map(entry => {
        if (block.type === "faq") return `<details><summary>${escape(entry.title)}</summary><p>${richHtml(entry.text)}</p></details>`;
        if (block.type === "gallery") {
          const image = img(entry.image || "", entry.alt || "");
          return image ? `<figure>${image}${entry.text ? `<figcaption>${richHtml(entry.text)}</figcaption>` : ""}</figure>` : "";
        }
        return `<article>${img(entry.image || "", entry.alt || "")}<h3>${escape(entry.title)}</h3><p>${richHtml(entry.text)}</p>${button("Mehr erfahren", entry.link || "")}</article>`;
      }).join("");
      const cls = block.type === "faq" ? "web-faq" : block.type === "schedule" ? "web-schedule" : "web-grid";
      inner = `${copy}<div class="${cls}">${entries}</div>`;
      break;
    }
    case "contact":
    case "newsletter": {
      const endpoint = /^https:\/\//i.test(block.link) && safeHref(block.link) ? block.link : "";
      const instructions = block.type === "newsletter"
        ? '<input type="hidden" name="type" value="newsletter">'
        : '<label>Name<input name="name" autocomplete="name" required></label>';
      const message = block.type === "contact"
        ? '<label>Nachricht<textarea name="message" rows="4" required></textarea></label>' : "";
      const form = endpoint ? `<form class="web-form" method="post" action="${escape(endpoint)}">${instructions}<label>E-Mail<input type="email" name="email" autocomplete="email" required></label>${message}<button>${escape(block.linkLabel || "Absenden")}</button></form>`
        : button(block.linkLabel || "E-Mail schreiben", block.link);
      inner = `${heading}${text}${form || (options.editor ? '<p>Formular-Endpunkt oder E-Mail-Adresse hinterlegen.</p>' : "")}`;
      break;
    }
    case "productGrid":
    case "productFeature": {
      const origin = safeOrigin(site.shop.origin);
      const demo = (options.editor || options.preview) && !origin;
      const cards = demo ? [
        { name: "Stoffbeutel", detail: "16,00 € · Beispiel" },
        { name: "Fördermitgliedschaft", detail: "45,00 € / Jahr · Beispiel" },
      ].slice(0, block.type === "productFeature" ? 1 : 2)
        .map(row => `<article><h3>${row.name}</h3><p>${row.detail}</p></article>`).join("") : "";
      inner = `${copy}${origin ? `<div class="web-shop" data-shop="${escape(origin)}" data-product="${escape(block.product)}" data-feature="${block.type === "productFeature"}">` : "<div>"}${cards ? `<div class="web-grid">${cards}</div>` : ""}${origin ? `<p><a href="${escape(origin)}/shop">Zum Shop</a></p>` : options.editor ? "<p>Beispielkatalog. Verbinde einen Shop unter Website.</p>" : ""}</div>`;
      break;
    }
  }

  return `<section class="web-block web-${block.type}" id="block-${escape(block.id)}" data-surface="${block.appearance}" data-layout="${block.layout}"${options.editor ? ` data-block="${escape(block.id)}" aria-label="${blockLabels[block.type]}"` : ""}><div class="web-inner">${inner}</div></section>`;
}

export function visibleBlocks(site: Site, page: Page) {
  return page.blocks.filter(block => !block.hidden && (!isShopBlock(block.type) || site.shop.enabled));
}

export function renderPage(site: Site, page: Page, theme: DesignSystem, options: RenderOptions = {}) {
  const palette = Object.entries(designVariables(theme)).map(([key, value]) => `${key}:${value}`).join(";");
  const links = site.pages.filter(candidate => candidate.navigation)
    .map(candidate => `<a href="${escape(relativePath(page, "/" + candidate.slug))}" data-page="${escape(candidate.id)}"${page.id === candidate.id ? ' aria-current="page"' : ""}>${escape(candidate.title)}</a>`).join("");
  const footerLinks = site.pages.filter(candidate => candidate.footerNavigation)
    .map(candidate => `<a href="${escape(relativePath(page, "/" + candidate.slug))}" data-page="${escape(candidate.id)}">${escape(candidate.title)}</a>`).join("");
  const first = site.pages.find(candidate => candidate.slug === "")!;
  const logo = mediaUrl(site, site.logo, options);
  const content = visibleBlocks(site, page).map((block, index) => renderBlock(site, page, block, options, index === 0)).join("");
  const inlineCss = `:root{${palette}}${options.stylesheet ? "" : websiteCss}${options.editor ? '[data-block]{cursor:pointer}[data-block]:hover{outline:2px dashed #568b71;outline-offset:-3px}[data-block].selected{outline:2px solid #2e8662;outline-offset:-2px}[contenteditable]{cursor:text;outline:2px solid #2e8662}' : ""}`;
  return `<!doctype html><html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${escape(page.description)}"><title>${escape(page.title)} · ${escape(site.name)}</title><style>${inlineCss}</style>${options.stylesheet ? `<link rel="stylesheet" href="${escape(options.stylesheet)}">` : ""}</head><body>
  <header class="web-nav"><a href="${escape(relativePath(page, "/"))}" data-page="${escape(first.id)}">${logo ? `<img src="${escape(logo)}" alt="${escape(site.name)}">` : `<strong>${escape(site.name)}</strong>`}</a><nav aria-label="Hauptnavigation">${links}</nav></header>
  <main>${content || (options.editor ? '<p class="web-empty">Füge links einen Abschnitt hinzu.</p>' : "")}</main>
  <footer class="web-footer"><strong>${escape(site.name)}</strong><span>${richHtml(site.footer)}</span>${footerLinks ? `<nav aria-label="Fußnavigation">${footerLinks}</nav>` : ""}</footer>
  ${options.shopScript && site.shop.enabled && safeOrigin(site.shop.origin) ? `<script src="${escape(options.shopScript)}" defer></script>` : ""}</body></html>`;
}
