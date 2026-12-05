import { useEffect, useRef, useState } from "react";
import {
  ArrowDownToLine, ArrowUpFromLine, Blocks, Braces, ChevronDown, ChevronRight, CircleCheck,
  Copy, Eye, EyeOff, FileText, GalleryHorizontal, Globe2, GripVertical, Image, Layers3,
  LayoutTemplate, Monitor, PanelsTopLeft, Plus, Redo2, Settings2, ShoppingBag,
  Smartphone, Sparkles, Undo2, Upload, X,
} from "lucide-react";
import {
  blockLabels, blockOf, importBeyond, isShopBlock, pageOf, readProject, safeOrigin, siteOf, slugOf,
} from "@site-backbone/builder";
import type { Block, BlockType, Media, Page, Project, Site } from "@site-backbone/builder";
import { starterProject } from "./examples";
import { hosted, loadProject, persistProject } from "./storage";
import { exportSite, readMedia, saveProject } from "./files";
import { Canvas, changedBlock } from "./canvas";
import { BlockInspector, DesignPanel, Field, iconButton, MediaPanel, SiteSettings, TextField } from "./panels";

type Left = "pages" | "blocks" | "media";
type Right = "block" | "site" | "design";
type DialogKind = "page" | "site" | "design" | "beyond";
type Change = (project: Project) => Project;
const fail = (error: unknown) => error instanceof Error ? error.message : "Die Aktion ist fehlgeschlagen.";
const types = Object.keys(blockLabels) as BlockType[];
const group = (type: BlockType) => isShopBlock(type) ? "Shop" : ["hero", "text", "image", "video", "gallery"].includes(type) ? "Inhalt" : "Erweitert";

function useProject() {
  const [project, setProject] = useState(starterProject);
  const [ready, setReady] = useState(false);
  const [saveState, setSaveState] = useState("Bereit");
  const current = useRef(project);
  const revision = useRef(0);
  const queue = useRef(Promise.resolve());
  const blocked = useRef(false);
  const sequence = useRef(0);
  const history = useRef({ past: [] as Project[], future: [] as Project[], key: "", time: 0 });

  useEffect(() => {
    let active = true;
    loadProject().then(saved => {
      if (!active || !saved) return;
      current.current = saved.project;
      revision.current = saved.revision;
      setProject(saved.project);
    }).catch(error => {
      if (!active) return;
      blocked.current = true;
      setSaveState("Gespeicherte Arbeitsdaten konnten nicht geladen werden: " + fail(error));
    }).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  function apply(next: Project) {
    current.current = next;
    setProject(next);
    if (blocked.current) return;
    const generation = ++sequence.current;
    setSaveState("Speichert …");
    queue.current = queue.current.then(async () => {
      if (blocked.current) return;
      revision.current = await persistProject(next, revision.current);
      if (generation === sequence.current) setSaveState(hosted ? "Auf Server gespeichert" : "Lokal gespeichert");
    }).catch(error => {
      blocked.current = true;
      setSaveState(fail(error));
    });
  }

  function update(change: Change, key = "") {
    const next = change(current.current);
    const stack = history.current;
    const time = Date.now();
    if (!(key && key === stack.key && time - stack.time < 900)) {
      stack.past = [...stack.past.slice(-59), current.current];
    }
    stack.future = [];
    stack.key = key;
    stack.time = time;
    apply(next);
  }

  function step(direction: "past" | "future") {
    const stack = history.current;
    const item = stack[direction].pop();
    if (!item) return;
    stack[direction === "past" ? "future" : "past"].push(current.current);
    stack.key = "";
    apply({ ...item, published: current.current.published });
  }

  function publish(site: Site, theme: Project["systems"][number]) {
    const snapshot = { site, theme, at: new Date().toISOString() };
    apply({ ...current.current, published: { ...current.current.published, [site.id]: snapshot } });
    return snapshot;
  }

  return { project, update, publish, ready, saveState, current, step,
    canUndo: Boolean(history.current.past.length), canRedo: Boolean(history.current.future.length) };
}

export function App() {
  const model = useProject();
  const { project } = model;
  const [siteId, setSiteId] = useState("");
  const [pageId, setPageId] = useState("");
  const [blockId, setBlockId] = useState("");
  const [left, setLeft] = useState<Left>("pages");
  const [right, setRight] = useState<Right>("block");
  const [width, setWidth] = useState<"desktop" | "mobile">("desktop");
  const [mode, setMode] = useState<"draft" | "preview" | "published">("draft");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [dialogKind, setDialogKind] = useState<DialogKind>("page");
  const [dialogName, setDialogName] = useState("");
  const [beyondFile, setBeyondFile] = useState<File>();
  const [dialogOrigin, setDialogOrigin] = useState("");
  const [dialogError, setDialogError] = useState("");
  const [draggedBlock, setDraggedBlock] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const backupInput = useRef<HTMLInputElement>(null);
  const site = project.sites.find(item => item.id === siteId) ?? project.sites[0];
  const page = site.pages.find(item => item.id === pageId) ?? site.pages[0];
  const theme = project.systems.find(item => item.id === site.designSystemId)!;
  const selected = page.blocks.find(item => item.id === blockId) ?? page.blocks[0];
  const published = Object.hasOwn(project.published, site.id) ? project.published[site.id] : undefined;
  const previewSite = mode === "published" && published ? published.site : site;
  const previewTheme = mode === "published" && published ? published.theme : theme;
  const previewPage = previewSite.pages.find(item => item.id === pageId) ?? previewSite.pages[0];

  useEffect(() => {
    function shortcuts(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z"
        || (event.target as Element | null)?.closest?.("input,textarea,[contenteditable]")) return;
      event.preventDefault();
      model.step(event.shiftKey ? "future" : "past");
    }
    window.addEventListener("keydown", shortcuts);
    return () => window.removeEventListener("keydown", shortcuts);
  });

  function changeSite(change: Partial<Site> | ((previous: Site) => Site), key = "", targetId = site.id) {
    model.update(previous => ({
      ...previous,
      sites: previous.sites.map(item => item.id !== targetId ? item : (
        typeof change === "function" ? change(item) : { ...item, ...change }
      )),
    }), key ? `${targetId}:${key}` : "");
  }

  function changePage(change: (previous: Page) => Page, key = "") {
    changeSite(item => ({ ...item, pages: item.pages.map(candidate => candidate.id === page.id ? change(candidate) : candidate) }),
      key ? `${page.id}:${key}` : "");
  }

  function changeBlock(id: string, change: (previous: Block) => Block, key = "") {
    changePage(item => ({ ...item, blocks: item.blocks.map(block => block.id === id ? change(block) : block) }),
      key ? `${id}:${key}` : "");
  }

  function setPage(id: string) {
    setPageId(id);
    setBlockId("");
  }

  function selectBlock(id: string) {
    setBlockId(id);
    setRight("block");
  }

  function addBlock(type: BlockType) {
    const next = blockOf(type);
    const after = selected ? page.blocks.findIndex(item => item.id === selected.id) + 1 : page.blocks.length;
    changePage(item => ({ ...item, blocks: [...item.blocks.slice(0, after), next, ...item.blocks.slice(after)] }));
    selectBlock(next.id);
    setMode("draft");
    setNotice(`${blockLabels[type]} hinzugefügt.`);
  }

  function moveBlock(from: number, to: number) {
    if (from < 0 || to < 0 || from === to || to >= page.blocks.length) return;
    const blocks = page.blocks.slice();
    const [item] = blocks.splice(from, 1);
    blocks.splice(to, 0, item);
    changePage(previous => ({ ...previous, blocks }));
    setNotice("Abschnitt verschoben.");
  }

  function cloneBlock(item: Block) {
    const clone = { ...structuredClone(item), id: crypto.randomUUID() };
    const position = page.blocks.indexOf(item) + 1;
    changePage(previous => ({ ...previous, blocks: [...previous.blocks.slice(0, position), clone, ...previous.blocks.slice(position)] }));
    selectBlock(clone.id);
  }

  function openDialog(kind: DialogKind, existingName = "") {
    setDialogKind(kind);
    setDialogName(existingName);
    setDialogError("");
    setBeyondFile(undefined);
    setDialogOrigin("");
    dialog.current?.showModal();
  }

  async function submitDialog() {
    const name = dialogName.trim();
    if (!name) return setDialogError("Gib einen Namen ein.");
    try {
      if (dialogKind === "page") {
        const slug = slugOf(name);
        if (!slug) throw new Error("Aus diesem Namen ergibt sich keine gültige Seitenadresse.");
        if (site.pages.some(item => item.slug === slug)) throw new Error("Diese Seitenadresse gibt es bereits.");
        const next = pageOf(name, slug, [blockOf("hero", { title: name })]);
        changeSite(previous => ({ ...previous, pages: [...previous.pages, next] }));
        setPage(next.id);
        setLeft("pages");
      } else if (dialogKind === "design") {
        const next = { ...structuredClone(theme), id: crypto.randomUUID(), name };
        model.update(previous => ({
          ...previous, systems: [...previous.systems, next],
          sites: previous.sites.map(item => item.id === site.id ? { ...item, designSystemId: next.id } : item),
        }));
        setRight("design");
      } else {
        const next = dialogKind === "beyond" ? await (async () => {
          if (!beyondFile) throw new Error("Wähle die JSON-Sicherung aus.");
          if (dialogOrigin.trim() && !safeOrigin(dialogOrigin.trim())) throw new Error("Gib eine gültige HTTPS-Adresse ohne Pfad an.");
          return importBeyond(JSON.parse(await beyondFile.text()), name, theme.id, dialogOrigin.trim());
        })() : siteOf(name, theme.id);
        model.update(previous => ({ ...previous, sites: [...previous.sites, next] }));
        setSiteId(next.id);
        setPage(next.pages[0].id);
        setLeft("pages");
      }
      dialog.current?.close();
      setMode("draft");
    } catch (error) {
      setDialogError(fail(error));
    }
  }

  async function upload(files: FileList) {
    const chosen = Array.from(files);
    try {
      const media = await Promise.all(chosen.map(readMedia));
      changeSite(previous => ({ ...previous, media: [...previous.media, ...media] }), "", site.id);
      setNotice(`${media.length} Datei(en) zur Mediathek hinzugefügt.`);
    } catch (error) {
      setNotice(fail(error));
    }
  }

  function useMedia(media: Media) {
    const video = media.mime.startsWith("video/");
    if (selected && (video ? selected.type === "video" : ["hero", "image"].includes(selected.type))) {
      changeBlock(selected.id, block => ({ ...block, image: media.id }));
      return selectBlock(selected.id);
    }
    const block = blockOf(video ? "video" : "image", { image: media.id });
    changePage(previous => ({ ...previous, blocks: [...previous.blocks, block] }));
    selectBlock(block.id);
  }

  function removeMedia(media: Media) {
    const used = site.logo === media.id || site.pages.some(item => item.blocks.some(block =>
      block.image === media.id || block.entries.some(entry => entry.image === media.id)));
    if (used) return setNotice("Dieses Medium wird in einem Entwurf verwendet. Entferne zuerst die Verweise darauf.");
    changeSite(previous => ({ ...previous, media: previous.media.filter(item => item.id !== media.id) }));
    setNotice("Medium aus der Mediathek entfernt.");
  }

  async function publishAndExport(makeSnapshot: boolean) {
    if (busy) return;
    if (!makeSnapshot && !published) return setNotice("Speichere zuerst einen Veröffentlichungsstand.");
    setBusy(true);
    try {
      const snapshot = makeSnapshot ? { site, theme } : published!;
      await exportSite(snapshot.site, snapshot.theme);
      if (makeSnapshot && !hosted) model.publish(snapshot.site, snapshot.theme);
      setNotice("Website-ZIP erstellt. Entpacke die Dateien in das Verzeichnis deiner statischen Website.");
    } catch (error) {
      setNotice(fail(error));
    } finally {
      setBusy(false);
    }
  }

  async function importProject(file?: File) {
    if (!file) return;
    try {
      if (file.size > 200 * 1024 * 1024) throw new Error("Die Sicherung überschreitet 200 MiB.");
      const restored = readProject(JSON.parse(await file.text()));
      if (!window.confirm("Diese Datei ersetzt die aktuell geöffneten Entwürfe. Du kannst vorher eine Sicherung exportieren. Fortfahren?")) return;
      model.update(() => restored);
      setSiteId(restored.sites[0].id);
      setPage(restored.sites[0].pages[0].id);
      setMode("draft");
      setNotice("Projektsicherung geladen.");
    } catch (error) {
      setNotice(fail(error));
    }
  }

  if (!model.ready) return <main className="loading">Studio wird geladen …</main>;

  return <div className="studio">
    <header className="masthead">
      <div className="brand"><span className="brand-icon"><Layers3 size={19} /></span><span>Site Backbone <small>Studio</small></span></div>
      <span className="toolbar-divider" />
      <div className="site-switch"><Globe2 size={16} /><select aria-label="Website" value={site.id} onChange={event => {
        setSiteId(event.target.value); setPage(""); setMode("draft"); setNotice("");
      }}>{project.sites.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select></div>
      {iconButton("Website anlegen", <Plus />, () => openDialog("site"))}
      <div className="header-spacer" />
      <span className="save-state" title={model.saveState}><CircleCheck size={14} />{model.saveState}</span>
      <details className="more-menu">
        <summary className="quiet" aria-label="Projektaktionen"><Settings2 size={16} /> <span>Projekt</span> <ChevronDown size={13} /></summary>
        <div className="menu">
          <button onClick={() => saveProject(project)}><ArrowDownToLine /> Projektsicherung laden</button>
          <button onClick={() => backupInput.current?.click()}><ArrowUpFromLine /> Projektsicherung öffnen</button>
          <button onClick={() => openDialog("beyond", "Beyond the Pose")}><Braces /> Beyond-the-Pose-Sicherung importieren</button>
          {document.querySelector('meta[name="backbone-source"]') && <a className="menu-download" href="/downloads/site-backbone-source.zip" download><ArrowDownToLine /> Quellcode (ZIP)</a>}
        </div>
      </details>
      <input hidden ref={backupInput} type="file" accept=".json,application/json" onChange={event => {
        const file = event.target.files?.[0]; event.target.value = ""; void importProject(file);
      }} />
      <button className={hosted ? "quiet" : "primary"} onClick={() => void publishAndExport(true)} disabled={busy}><Upload size={15} /> <span>Website exportieren</span></button>
      {hosted && <button className="primary" onClick={() => {
        if (site.shop.enabled && !site.shop.origin) return setNotice("Verbinde zuerst den Shop oder deaktiviere das Modul.");
        model.publish(site, theme);
        setNotice("Veröffentlichung gespeichert, sobald die Speicheranzeige den Server bestätigt.");
      }}>Veröffentlichen</button>}
    </header>

    <div className="workspace">
      <aside className="left-panel" aria-label="Seiten und Bausteine">
        <div className="tabbar" aria-label="Werkzeuge">
          <button className={left === "pages" ? "active" : ""} onClick={() => setLeft("pages")}><PanelsTopLeft /> Seiten</button>
          <button className={left === "blocks" ? "active" : ""} onClick={() => setLeft("blocks")}><Blocks /> Blöcke</button>
          <button className={left === "media" ? "active" : ""} onClick={() => setLeft("media")}><Image /> Medien</button>
        </div>
        <div className="left-scroll">
          {left === "pages" && <>
            <div className="panel-title"><h2>Seiten</h2>{iconButton("Seite hinzufügen", <Plus />, () => openDialog("page"))}</div>
            <div className="page-list">
              {site.pages.map(item => <button key={item.id} className={page.id === item.id ? "page-row current" : "page-row"} onClick={() => { setPage(item.id); setMode("draft"); }}>
                <FileText size={15} /><span>{item.title || "Unbenannt"}</span>{item.slug === "" && <small>Home</small>}
              </button>)}
            </div>
            <div className="panel-title section-title"><h2>Abschnitte</h2>{iconButton("Bausteine öffnen", <Plus />, () => setLeft("blocks"))}</div>
            <div className="block-list">
              {page.blocks.map((item, index) => <button key={item.id} draggable className={selected?.id === item.id ? "block-row current" : "block-row"}
                onDragStart={event => {
                  event.dataTransfer.setData("text/plain", item.id); event.dataTransfer.effectAllowed = "move"; setDraggedBlock(item.id);
                }}
                onDragEnd={() => setDraggedBlock("")}
                onDragOver={event => { if (draggedBlock) event.preventDefault(); }}
                onDrop={event => {
                  event.preventDefault();
                  const from = page.blocks.findIndex(block => block.id === draggedBlock);
                  moveBlock(from, index);
                  setDraggedBlock("");
                }}
                onClick={() => selectBlock(item.id)}>
                <GripVertical size={14} /><span>{item.title || blockLabels[item.type]}</span>
                {item.hidden ? <EyeOff size={13} /> : <ChevronRight size={13} />}
              </button>)}
            </div>
            <button className="quiet stretch add-block" onClick={() => setLeft("blocks")}><Plus size={16} /> Abschnitt hinzufügen</button>
            <details className="page-setup"><summary>Seiteneinstellungen</summary><div className="details-body">
              <TextField label="Seitentitel" value={page.title} onChange={title => changePage(item => ({ ...item, title }), "title")} />
              <Field label="Seitenadresse">
                <input key={page.id + page.slug} defaultValue={page.slug} disabled={page.slug === ""} placeholder="seitenadresse" onBlur={event => {
                  const value = slugOf(event.target.value);
                  if (!value || site.pages.some(item => item.id !== page.id && item.slug === value)) {
                    event.target.value = page.slug;
                    if (value !== page.slug) setNotice("Diese Seitenadresse ist ungültig oder schon vergeben.");
                    return;
                  }
                  if (value !== page.slug) {
                    const oldPath = `/${page.slug}/`;
                    const newPath = `/${value}/`;
                    changeSite(item => ({ ...item, pages: item.pages.map(candidate => ({
                      ...candidate, slug: candidate.id === page.id ? value : candidate.slug,
                      blocks: candidate.blocks.map(block => ({
                        ...block, link: block.link === oldPath ? newPath : block.link,
                        entries: block.entries.map(entry => ({ ...entry, link: entry.link === oldPath ? newPath : entry.link })),
                      })),
                    })) }));
                  }
                }} />
              </Field>
              <TextField label="Meta-Beschreibung" value={page.description} onChange={description => changePage(item => ({ ...item, description }), "description")} multiline />
              <label className="check"><input type="checkbox" checked={page.navigation} onChange={event => changePage(item => ({ ...item, navigation: event.target.checked }))} /> In der Navigation anzeigen</label>
              <label className="check"><input type="checkbox" checked={page.footerNavigation ?? false} onChange={event => changePage(item => ({ ...item, footerNavigation: event.target.checked }))} /> Im Footer verlinken</label>
              <button className="quiet stretch" onClick={() => {
                const base = `${page.slug || "startseite"}-kopie`;
                let slug = base;
                let suffix = 2;
                while (site.pages.some(item => item.slug === slug)) slug = `${base}-${suffix++}`;
                const next = { ...structuredClone(page), id: crypto.randomUUID(), slug, title: page.title + " (Kopie)" };
                changeSite(item => ({ ...item, pages: [...item.pages, next] }));
                setPage(next.id);
              }}><Copy size={14} /> Seite duplizieren</button>
              {page.slug && <button className="danger stretch" onClick={() => {
                changeSite(item => ({ ...item, pages: item.pages.filter(candidate => candidate.id !== page.id) }));
                setPage("");
                setNotice("Seite entfernt. Rückgängig ist verfügbar.");
              }}>Seite entfernen</button>}
            </div></details>
          </>}
          {left === "blocks" && <>
            <div className="panel-title"><h2>Bausteine</h2></div>
            {["Inhalt", "Erweitert", "Shop"].map(label => <section key={label} className="block-picker">
              <h3>{label}</h3>
              {label === "Shop" && !site.shop.enabled ? <button className="quiet stretch" onClick={() => setRight("site")}><ShoppingBag size={15} /> Shop einrichten</button>
                : types.filter(type => group(type) === label).map(type => <button key={type} onClick={() => addBlock(type)}>
                  {isShopBlock(type) ? <ShoppingBag size={16} /> : type === "hero" ? <LayoutTemplate size={16} /> : type === "gallery" ? <GalleryHorizontal size={16} /> : <Blocks size={15} />}
                  <span>{blockLabels[type]}</span><Plus size={14} />
                </button>)}
            </section>)}
          </>}
          {left === "media" && <><div className="panel-title"><h2>Mediathek</h2></div><MediaPanel site={site} onUpload={files => void upload(files)} onUse={useMedia} onRemove={removeMedia} /></>}
        </div>
      </aside>

      <main className="center-panel">
        <div className="canvas-toolbar">
          <div className="route"><PanelsTopLeft size={15} /><span>{previewPage.title}</span><small>/{previewPage.slug}</small></div>
          <div className="control-group">
            {iconButton("Rückgängig", <Undo2 />, () => model.step("past"), !model.canUndo)}
            {iconButton("Wiederholen", <Redo2 />, () => model.step("future"), !model.canRedo)}
            <span className="toolbar-divider" />
            <button className={width === "desktop" ? "icon-btn pressed" : "icon-btn"} aria-label="Desktop-Ansicht" aria-pressed={width === "desktop"} onClick={() => setWidth("desktop")}><Monitor /></button>
            <button className={width === "mobile" ? "icon-btn pressed" : "icon-btn"} aria-label="Mobilansicht" aria-pressed={width === "mobile"} onClick={() => setWidth("mobile")}><Smartphone /></button>
          </div>
          <div className="control-group">
            <select className="mode-select" aria-label="Ansicht" value={mode} onChange={event => setMode(event.target.value as typeof mode)}>
              <option value="draft">Bearbeiten</option><option value="preview">Vorschau</option>
              {published && <option value="published">{hosted ? "Veröffentlichter Stand" : "Exportierter Stand"}</option>}
            </select>
            {mode === "published" && iconButton("Exportierten Stand herunterladen", <ArrowDownToLine />, () => void publishAndExport(false), busy)}
          </div>
        </div>
        <div className="canvas-scroll">
          <div className={width === "mobile" ? "canvas mobile" : "canvas"}>
            <Canvas site={previewSite} page={previewPage} theme={previewTheme} editor={mode === "draft"} selected={selected?.id || ""}
              onPage={setPage} onBlock={selectBlock} onEdit={(id, field, value) => changeBlock(id, item => changedBlock(item, field, value))} />
          </div>
        </div>
        <footer className="canvas-status" role="status"><span>{notice || (mode === "draft" ? (hosted ? "Entwurf · Änderungen werden auf dem Server gespeichert" : "Entwurf · Änderungen werden lokal gespeichert") : mode === "published" ? (hosted ? "Zuletzt veröffentlichter Stand" : "Zuletzt exportierter Stand") : "Vorschau des aktuellen Entwurfs")}</span><span>{hosted && published ? <a href={"/_backbone/sites/" + site.id + "/"} target="_blank" rel="noreferrer">Live-Seite öffnen</a> : width === "mobile" ? "Mobil" : "Desktop"}</span></footer>
      </main>

      <aside className="right-panel" aria-label="Eigenschaften">
        <div className="tabbar" aria-label="Eigenschaften wählen">
          <button className={right === "block" ? "active" : ""} onClick={() => setRight("block")}><Settings2 /> Abschnitt</button>
          <button className={right === "site" ? "active" : ""} onClick={() => setRight("site")}><Globe2 /> Website</button>
          <button className={right === "design" ? "active" : ""} onClick={() => setRight("design")}><Sparkles /> Design</button>
        </div>
        <div className="right-scroll">
          {right === "block" && (selected ? <BlockInspector key={selected.id} block={selected} site={site}
            onChange={patch => changeBlock(selected.id, item => ({ ...item, ...patch }), Object.keys(patch).join("-"))}
            onClone={() => cloneBlock(selected)} onMove={direction => { const index = page.blocks.indexOf(selected); moveBlock(index, index + direction); }}
            onDelete={() => {
              changePage(item => ({ ...item, blocks: item.blocks.filter(block => block.id !== selected.id) }));
              setBlockId(""); setNotice("Abschnitt entfernt. Rückgängig ist verfügbar.");
            }} /> : <div className="empty-sidebar"><Eye size={24} /><p>Wähle einen Abschnitt oder füge einen neuen hinzu.</p></div>)}
          {right === "site" && <SiteSettings site={site} onChange={change => changeSite(change, Object.keys(change).join("-"))} onOrigin={value => {
            const origin = safeOrigin(value.trim());
            if (value.trim() && !origin) return setNotice("Die Shop-Adresse muss eine HTTPS-Adresse ohne Pfad sein.");
            if (origin === site.shop.origin) return;
            changeSite({ shop: { ...site.shop, origin } });
            setNotice(origin ? "Shop-Adresse gespeichert." : "Shop-Verbindung entfernt.");
          }} />}
          {right === "design" && <DesignPanel key={theme.id + JSON.stringify(theme)} theme={theme} themes={project.systems}
            onAssign={designSystemId => changeSite({ designSystemId })} onCreate={() => openDialog("design")} onSave={next => {
              model.update(previous => ({ ...previous, systems: previous.systems.map(item => item.id === next.id ? next : item) }));
              setNotice("Designsystem gespeichert.");
            }} />}
        </div>
      </aside>
    </div>

    <dialog ref={dialog} aria-labelledby="dialog-title">
      <form onSubmit={event => { event.preventDefault(); void submitDialog(); }}>
        <div className="dialog-heading">
          <h2 id="dialog-title">{({ page: "Seite hinzufügen", site: "Website anlegen", design: "Designsystem anlegen", beyond: "Beyond the Pose importieren" })[dialogKind]}</h2>
          {iconButton("Dialog schließen", <X />, () => dialog.current?.close())}
        </div>
        <Field label="Name"><input autoFocus required maxLength={90} value={dialogName} onChange={event => setDialogName(event.target.value)} /></Field>
        {dialogKind === "beyond" && <>
          <Field label="Redaktionssicherung (JSON)"><input type="file" accept=".json,application/json" required onChange={event => setBeyondFile(event.target.files?.[0])} /></Field>
          <TextField label="Adresse für bestehende Medien (optional)" value={dialogOrigin} onChange={setDialogOrigin} placeholder="https://…" />
          <p className="help">Der Import legt eine neue Website aus den Texten, Galerien und Terminlisten der Sicherung an.</p>
        </>}
        {dialogError && <p className="error" role="alert">{dialogError}</p>}
        <button className="primary stretch" type="submit">{dialogKind === "beyond" ? "Importieren" : "Anlegen"}</button>
      </form>
    </dialog>
  </div>;
}
