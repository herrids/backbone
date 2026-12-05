import { createServer } from "node:http";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { hydrateCatalog, mediaDataPattern, readProject, renderPage, safeOrigin, visibleBlocks, websiteCss } from "@site-backbone/builder";

const admin = process.env.BACKBONE_ADMIN_USER || "admin";
const password = process.env.BACKBONE_ADMIN_PASSWORD || "";
const port = Number(process.env.PORT || 3000);
const address = process.env.HOST || "127.0.0.1";
const origin = new URL(process.env.BACKBONE_PUBLIC_ORIGIN || `http://localhost:${port}`).origin;
const stateFile = resolve(process.env.BACKBONE_DATA_FILE || "backbone-data/workspace.json");
const studio = fileURLToPath(new URL("../studio/dist/", import.meta.url));
const root = "/_backbone";
const studioPath = root + "/studio";
const apiPath = root + "/workspace";
const limit = 64 * 1024 * 1024;
const hash = value => createHash("sha256").update(value).digest();
if (password.length < 16 || admin.includes(":")) {
  throw new Error("Setze BACKBONE_ADMIN_PASSWORD mit mindestens 16 Zeichen und einen gültigen BACKBONE_ADMIN_USER.");
}
const expected = hash("Basic " + Buffer.from(`${admin}:${password}`).toString("base64"));
const authorized = request => timingSafeEqual(hash(request.headers.authorization || ""), expected);

const noCache = { "Cache-Control": "no-store" };
const types = { js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", webp: "image/webp" };
const html = "text/html; charset=utf-8";
const json = "application/json; charset=utf-8";
const plain = "text/plain; charset=utf-8";

function respond(response, status, contentType, data = "", headers = noCache) {
  response.writeHead(status, { "Content-Type": contentType, "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", ...headers });
  response.end(data);
}

async function current() {
  try {
    const saved = JSON.parse(await readFile(stateFile, "utf8"));
    return { project: readProject(saved.project), revision: saved.revision };
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

let queue = Promise.resolve();
async function save(project, expectedRevision) {
  const operation = queue.then(async () => {
    const previous = await current();
    if ((previous?.revision ?? 0) !== expectedRevision) return null;
    const updated = { project, revision: expectedRevision + 1 };
    const temporary = `${stateFile}.${randomUUID()}.tmp`;
    await mkdir(dirname(stateFile), { recursive: true, mode: 0o700 });
    try {
      await writeFile(temporary, JSON.stringify(updated), { mode: 0o600, flag: "wx" });
      await rename(temporary, stateFile);
    } finally {
      await rm(temporary, { force: true });
    }
    return updated.revision;
  });
  queue = operation.catch(() => {});
  return operation;
}

async function payload(request) {
  const parts = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > limit) return null;
    parts.push(chunk);
  }
  return JSON.parse(Buffer.concat(parts).toString("utf8"));
}

function publicHeaders(site) {
  const shop = site.shop.enabled ? safeOrigin(site.shop.origin) : "";
  return { ...noCache, "Content-Security-Policy":
    `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https:; media-src 'self' https:; connect-src ${shop || "'none'"}; form-action https:; base-uri 'none'; frame-ancestors 'none'` };
}

async function handle(request, response) {
  const path = new URL(request.url || "/", origin).pathname;
  const method = request.method;
  if (path === apiPath || path === studioPath || path.startsWith(studioPath + "/")) {
    if (!authorized(request)) {
      return respond(response, 401, plain, "Redaktionszugang erforderlich.", {
        ...noCache, "WWW-Authenticate": 'Basic realm="Site Backbone", charset="UTF-8"',
      });
    }
    if (path === apiPath) {
      if (method === "GET") {
        const saved = await current();
        return saved ? respond(response, 200, json, JSON.stringify(saved)) : respond(response, 204, json);
      }
      if (method !== "PUT") return respond(response, 405, plain, "Methode nicht erlaubt.", { ...noCache, Allow: "GET, PUT" });
      if (request.headers.origin !== origin || !/^application\/json(?:;|$)/i.test(request.headers["content-type"] || "")) {
        return respond(response, 403, plain, "Ungültiger Ursprung.");
      }
      if (Number(request.headers["content-length"] || 0) > limit) return respond(response, 413, plain, "Projekt überschreitet das Speicherlimit.");
      let input, project;
      try {
        input = await payload(request);
        if (!input) return respond(response, 413, plain, "Projekt überschreitet das Speicherlimit.");
        if (!Number.isSafeInteger(input.revision) || input.revision < 0) throw new Error();
        project = readProject(input.project);
      } catch {
        return respond(response, 400, plain, "Ungültige Projektdaten.");
      }
      const revision = await save(project, input.revision);
      return revision === null
        ? respond(response, 409, plain, "Inzwischen wurde ein neuer Entwurf gespeichert.")
        : respond(response, 200, json, JSON.stringify({ revision }));
    }
    if (method !== "GET") return respond(response, 405, plain, "Methode nicht erlaubt.");
    if (path === studioPath) {
      response.writeHead(308, { Location: studioPath + "/" });
      return response.end();
    }
    const asset = path.slice(studioPath.length + 1);
    if (!asset || asset === "index.html") {
      const index = (await readFile(resolve(studio, "index.html"), "utf8"))
        .replaceAll('"/assets/', `"${studioPath}/assets/`)
        .replace("</head>", `<meta name="backbone-workspace" content="${apiPath}"></head>`);
      return respond(response, 200, html, index, { ...noCache, "X-Frame-Options": "DENY" });
    }
    if (/^assets\/[a-z\d_.-]+\.(?:js|css)$/i.test(asset)) {
      return respond(response, 200, types[asset.split(".").at(-1)], await readFile(resolve(studio, asset)));
    }
    return respond(response, 404, plain, "Datei nicht gefunden.");
  }

  if (method !== "GET") return respond(response, 405, plain, "Methode nicht erlaubt.");
  if (/^\/examples\/(?:coast|practice)\.webp$/.test(path)) {
    return respond(response, 200, "image/webp", await readFile(resolve(studio, "." + path)));
  }
  if (path === root + "/website.css") return respond(response, 200, types.css, websiteCss);
  if (path === root + "/shop.js") return respond(response, 200, types.js, `(${hydrateCatalog.toString()})(document);`);

  const project = (await current())?.project;
  const snapshots = project?.published ?? {};
  const indexed = /^\/_backbone\/sites\/([a-z\d-]+)(\/.*)?$/i.exec(path);
  const media = /^\/_backbone\/media\/([a-z\d-]+)\/([a-z\d-]+)$/i.exec(path);
  const siteId = media?.[1] || indexed?.[1] || process.env.BACKBONE_SITE_ID || Object.keys(snapshots)[0];
  const snapshot = siteId && Object.hasOwn(snapshots, siteId) ? snapshots[siteId] : undefined;
  if (!snapshot) return respond(response, 404, plain, "Für diese Adresse ist noch keine Website veröffentlicht.");

  const { site, theme } = snapshot;
  if (media) {
    const entry = site.media.find(item => item.id === media[2]);
    const visible = entry && (site.logo === entry.id || site.pages.some(page =>
      visibleBlocks(site, page).some(block => block.image === entry.id || block.entries.some(item => item.image === entry.id))));
    if (!entry || !visible || !mediaDataPattern.test(entry.data)) return respond(response, 404, plain, "Medium nicht gefunden.");
    return respond(response, 200, entry.mime, Buffer.from(entry.data.slice(entry.data.indexOf(",") + 1), "base64"));
  }

  const relative = indexed ? indexed[2] || "/" : path;
  const match = /^\/([a-z\d-]+)?\/?$/.exec(relative);
  const page = match && site.pages.find(item => item.slug === (match[1] || ""));
  if (!page) return respond(response, 404, plain, "Seite nicht gefunden.");
  if (!path.endsWith("/")) {
    response.writeHead(308, { Location: path + "/" });
    return response.end();
  }
  const mediaPaths = Object.fromEntries([
    ...site.media.map(entry => [entry.id, `${root}/media/${site.id}/${entry.id}`]),
    ["/examples/coast.webp", "/examples/coast.webp"],
    ["/examples/practice.webp", "/examples/practice.webp"],
  ]);
  return respond(response, 200, html, renderPage(site, page, theme, {
    mediaPaths, stylesheet: root + "/website.css", shopScript: root + "/shop.js",
  }), publicHeaders(site));
}

createServer((request, response) => {
  handle(request, response).catch(error => {
    if (error.code === "ENOENT") return respond(response, 404, plain, "Datei fehlt. Der Studio-Build muss vorliegen.");
    console.error(error.message);
    respond(response, 500, plain, "Die Anfrage konnte nicht abgeschlossen werden.");
  });
}).listen(port, address, () => console.log(`Site Backbone hört auf ${address}:${port}; Studio unter ${studioPath}/`));
