import { colorKeys, designVariables, enabledModules, resolveDesignSystem } from "@site-backbone/core";
import type { ColorKey, DesignSystem } from "@site-backbone/core";
import { productPrice } from "@site-backbone/shop";
import { demoShop, loadState, storeState } from "./state";
import "./style.css";

const colorLabels: Record<ColorKey, string> = {
  background: "Hintergrund", surface: "Fläche", text: "Text",
  muted: "Sekundärtext", accent: "Akzent", onAccent: "Text auf Akzent",
};

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
  <header class="topbar">
    <strong class="brand"><span class="brand-mark" aria-hidden="true"></span> Site Backbone</strong>
    <div class="top-actions">
      <div class="site-select"><label for="site">Website</label><select id="site"></select></div>
      <button id="new-site" class="quiet" type="button">Website anlegen</button>
    </div>
  </header>
  <main>
    <section class="workbar" aria-labelledby="title">
      <div>
        <h1 id="title">Designsysteme</h1>
        <p>Gestaltung zentral pflegen und pro Website zuweisen.</p>
      </div>
      <button id="export" class="quiet" type="button">Website-Konfiguration exportieren</button>
    </section>
    <div class="workspace">
      <section class="panel library" aria-label="Designsystem bearbeiten">
        <div class="panel-heading">
          <h2>Designsystem</h2>
          <button id="new-system" class="quiet" type="button">Neu</button>
        </div>
        <div class="field"><label for="system">Designsystem auswählen</label><select id="system"></select></div>
        <form id="system-form">
          <label class="field">Name <input name="name" required maxlength="80"></label>
          <fieldset>
            <legend>Farben</legend>
            <div class="color-grid">
              ${colorKeys.map(key => `<label class="color-field"><input type="color" name="${key}"><span>${colorLabels[key]}</span></label>`).join("")}
            </div>
          </fieldset>
          <fieldset>
            <legend>Typografie</legend>
            <label class="field">Überschriften <input name="headingFont" required maxlength="100"></label>
            <label class="field">Fließtext <input name="bodyFont" required maxlength="100"></label>
          </fieldset>
          <div class="columns">
            <label class="field">Radius (px) <input name="radius" type="number" min="0" max="40" required></label>
            <label class="field">Abstand (px) <input name="spacing" type="number" min="4" max="24" required></label>
          </div>
          <div class="form-actions">
            <button type="submit">Speichern</button>
            <button id="assign" class="quiet" type="button">Website zuweisen</button>
          </div>
        </form>
      </section>
      <section class="preview-panel" aria-label="Website-Vorschau">
        <div class="panel-heading preview-heading">
          <h2>Live-Vorschau</h2>
          <span id="assigned"></span>
        </div>
        <div id="preview" class="preview">
          <header class="preview-nav"><strong id="preview-name"></strong><span>Startseite</span></header>
          <section class="preview-hero">
            <div class="preview-copy">
              <h3 id="preview-title"></h3>
              <p id="preview-text"></p>
              <span class="example-action" id="preview-action"></span>
            </div>
            <div class="preview-art" aria-hidden="true"><span></span></div>
          </section>
          <section class="preview-catalog" id="catalog" hidden aria-labelledby="catalog-title">
            <h4 id="catalog-title">Produkte</h4>
            <div class="catalog-grid" id="catalog-grid"></div>
          </section>
        </div>
        <div class="preview-controls">
          <details>
            <summary>Vorschau-Inhalt bearbeiten</summary>
            <form id="content-form">
              <label class="field">Überschrift <input name="heading" maxlength="160" required></label>
              <label class="field">Beschreibung <textarea name="description" rows="3" maxlength="1000"></textarea></label>
              <label class="field">Button-Text <input name="actionLabel" maxlength="60"></label>
              <button type="submit">Inhalt speichern</button>
            </form>
          </details>
          <label class="toggle"><input id="shop" type="checkbox"> Shop-Modul</label>
        </div>
        <p class="storage-note">Studio-Daten werden in diesem Browser gespeichert.</p>
        <p id="status" role="status" aria-live="polite"></p>
      </section>
    </div>
  </main>
  <dialog id="create-dialog" aria-labelledby="dialog-title">
    <form id="create-form">
      <h2 id="dialog-title"></h2>
      <label class="field">Name <input name="name" required maxlength="80" autofocus></label>
      <div class="form-actions">
        <button type="submit">Anlegen</button>
        <button id="cancel" class="quiet" type="button">Abbrechen</button>
      </div>
    </form>
  </dialog>
`;

function element<T extends HTMLElement>(id: string): T {
  return document.querySelector<T>(`#${id}`)!;
}

const loaded = loadState();
const state = loaded.state;
const currentSite = () => state.sites.find(({ id }) => id === state.siteId)!;
let selectedSystem = currentSite().designSystemId;

const siteSelect = element<HTMLSelectElement>("site");
const systemSelect = element<HTMLSelectElement>("system");
const designForm = element<HTMLFormElement>("system-form");
const contentForm = element<HTMLFormElement>("content-form");
const shopToggle = element<HTMLInputElement>("shop");
const preview = element("preview");
const status = element("status");

function populate(select: HTMLSelectElement, items: { id: string; name: string }[], selected: string) {
  select.replaceChildren(...items.map(item => new Option(item.name, item.id)));
  select.value = selected;
}

function formField(form: HTMLFormElement, name: string) {
  return form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
}

function writeForm(form: HTMLFormElement, fields: Record<string, string | number>) {
  for (const [name, value] of Object.entries(fields)) formField(form, name).value = String(value);
}

function activeDesign() {
  return state.systems.find(({ id }) => id === selectedSystem)!;
}

function draftDesign(): DesignSystem {
  const values = new FormData(designForm);
  const read = (key: string) => String(values.get(key) ?? "").trim();
  return {
    id: selectedSystem,
    name: read("name"),
    colors: Object.fromEntries(colorKeys.map(key => [key, read(key)])) as DesignSystem["colors"],
    typography: { heading: read("headingFont"), body: read("bodyFont") },
    radius: read("radius") ? Number(read("radius")) : NaN,
    spacing: read("spacing") ? Number(read("spacing")) : NaN,
  };
}

function applyDesign(design: DesignSystem) {
  for (const [key, value] of Object.entries(designVariables(design))) {
    preview.style.setProperty(key, value);
  }
}

function persist(message: string) {
  status.textContent = storeState(state)
    ? message
    : "Speichern im Browser fehlgeschlagen. Die Änderungen bleiben bis zum Neuladen sichtbar.";
}

async function renderCatalog() {
  const catalog = element("catalog");
  const grid = element("catalog-grid");
  const site = currentSite();
  const [shop] = enabledModules(site, [demoShop]);
  shopToggle.checked = Boolean(shop);
  catalog.hidden = !shop;
  grid.replaceChildren();
  if (!shop) return;

  const products = await shop.backend.listPublishedProducts();
  if (currentSite() !== site || site.modules.shop !== true) return;
  grid.replaceChildren(...products.map(product => {
    const card = document.createElement("article");
    const name = document.createElement("strong");
    const price = document.createElement("span");
    name.textContent = product.name;
    price.textContent = productPrice(product, "de-DE");
    card.append(name, price);
    return card;
  }));
}

function renderSite() {
  const site = currentSite();
  populate(siteSelect, state.sites, state.siteId);
  writeForm(contentForm, { ...site.content });
  element("preview-name").textContent = site.name;
  element("preview-title").textContent = site.content.heading;
  element("preview-text").textContent = site.content.description;
  const action = element("preview-action");
  action.textContent = site.content.actionLabel;
  action.hidden = !site.content.actionLabel;
  element("assigned").textContent = `Zugewiesen: ${resolveDesignSystem(site, state.systems).name}`;
  element<HTMLButtonElement>("assign").disabled = site.designSystemId === selectedSystem;
  void renderCatalog();
}

function renderDesign() {
  const design = activeDesign();
  populate(systemSelect, state.systems, selectedSystem);
  writeForm(designForm, {
    name: design.name,
    ...design.colors,
    headingFont: design.typography.heading,
    bodyFont: design.typography.body,
    radius: design.radius,
    spacing: design.spacing,
  });
  applyDesign(design);
  renderSite();
}

siteSelect.addEventListener("change", () => {
  state.siteId = siteSelect.value;
  selectedSystem = currentSite().designSystemId;
  renderDesign();
  persist("");
});

systemSelect.addEventListener("change", () => {
  selectedSystem = systemSelect.value;
  renderDesign();
  status.textContent = "";
});

designForm.addEventListener("input", () => {
  try {
    applyDesign(draftDesign());
  } catch {
    // Keep the last valid preview while the user is still typing.
  }
});

function saveDesign(assign: boolean) {
  const design = draftDesign();
  try {
    if (!design.name) throw new Error("Bitte gib einen Namen ein.");
    applyDesign(design);
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Ungültiges Designsystem.";
    return;
  }

  state.systems[state.systems.findIndex(({ id }) => id === design.id)] = design;
  if (assign) currentSite().designSystemId = design.id;
  renderDesign();
  persist(assign ? `„${design.name}“ wurde ${currentSite().name} zugewiesen.` : "Designsystem gespeichert.");
}

designForm.addEventListener("submit", event => {
  event.preventDefault();
  saveDesign(false);
});

element("assign").addEventListener("click", () => {
  if (designForm.reportValidity()) saveDesign(true);
});

contentForm.addEventListener("submit", event => {
  event.preventDefault();
  const content = {
    heading: formField(contentForm, "heading").value.trim(),
    description: formField(contentForm, "description").value.trim(),
    actionLabel: formField(contentForm, "actionLabel").value.trim(),
  };
  if (!content.heading) {
    status.textContent = "Bitte gib eine Überschrift ein.";
    return;
  }
  currentSite().content = content;
  renderSite();
  persist("Vorschau-Inhalt gespeichert.");
});

shopToggle.addEventListener("change", () => {
  const enabled = shopToggle.checked;
  const site = currentSite();
  site.modules = { ...site.modules, shop: enabled };
  void renderCatalog();
  persist(enabled ? "Shop-Modul aktiviert." : "Shop-Modul deaktiviert.");
});

const dialog = element<HTMLDialogElement>("create-dialog");
const createForm = element<HTMLFormElement>("create-form");
const createName = formField(createForm, "name");
let creation: "site" | "system" = "system";

function startCreating(kind: typeof creation) {
  creation = kind;
  element("dialog-title").textContent = kind === "site" ? "Website anlegen" : "Designsystem anlegen";
  createForm.reset();
  createName.setCustomValidity("");
  dialog.showModal();
}

element("new-system").addEventListener("click", () => startCreating("system"));
element("new-site").addEventListener("click", () => startCreating("site"));
element("cancel").addEventListener("click", () => dialog.close());
createName.addEventListener("input", () => createName.setCustomValidity(""));

createForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = createName.value.trim();
  if (!name) {
    createName.setCustomValidity("Bitte gib einen Namen ein.");
    createName.reportValidity();
    return;
  }

  const id = crypto.randomUUID();
  if (creation === "system") {
    state.systems.push({ ...structuredClone(activeDesign()), id, name });
    selectedSystem = id;
  } else {
    state.sites.push({
      id, name, designSystemId: selectedSystem, modules: {},
      content: { heading: name, description: "", actionLabel: "" },
    });
    state.siteId = id;
  }

  dialog.close();
  renderDesign();
  persist(creation === "system" ? "Designsystem angelegt." : "Website angelegt.");
});

element("export").addEventListener("click", () => {
  const { content, ...site } = currentSite();
  const designSystem = resolveDesignSystem(site, state.systems);
  const json = JSON.stringify({ version: 1, site, designSystem, content }, null, 2);
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${site.id}.site-backbone.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = "Website-Konfiguration exportiert.";
});

renderDesign();
status.textContent = loaded.warning;
