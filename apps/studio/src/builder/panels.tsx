import { ChevronDown, ChevronUp, Eye, EyeOff, Copy, Trash2, Plus, Upload, Image as ImageIcon, Film } from "lucide-react";
import { colorKeys, designVariables } from "@site-backbone/core";
import type { DesignSystem } from "@site-backbone/core";
import { blockLabels, isShopBlock } from "@site-backbone/builder";
import type { Block, Entry, Media, Site } from "@site-backbone/builder";
import { useState } from "react";
import type { ReactNode } from "react";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field">{label}{children}</label>;
}

export function TextField({ label, value, onChange, multiline = false, placeholder }: {
  label: string; value: string; onChange(value: string): void; multiline?: boolean; placeholder?: string;
}) {
  return <Field label={label}>{multiline
    ? <textarea value={value} rows={4} maxLength={10000} placeholder={placeholder} onChange={event => onChange(event.target.value)} />
    : <input value={value} maxLength={400} placeholder={placeholder} onChange={event => onChange(event.target.value)} />}</Field>;
}

export function iconButton(label: string, content: ReactNode, onClick: () => void, disabled = false) {
  return <button className="icon-btn" type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick}>{content}</button>;
}

const samples = [
  { id: "/examples/coast.webp", name: "Küste", mime: "image/webp", data: "/examples/coast.webp" },
  { id: "/examples/practice.webp", name: "Klangschale", mime: "image/webp", data: "/examples/practice.webp" },
];
export const mediaItems = (site: Site) => [...site.media, ...samples];

function MediaChoice({ site, value, onChange, video = false }: { site: Site; value: string; onChange(value: string): void; video?: boolean }) {
  const options = mediaItems(site).filter(media => media.mime.startsWith(video ? "video/" : "image/"));
  const selected = options.some(media => media.id === value);
  return <>
    <Field label={video ? "Video aus Mediathek" : "Bild aus Mediathek"}>
      <select value={selected ? value : ""} onChange={event => onChange(event.target.value)}>
        <option value="">Medium wählen</option>
        {options.map(media => <option key={media.id} value={media.id}>{media.name}</option>)}
      </select>
    </Field>
    <TextField label={video ? "Video-URL" : "Bild-URL"} value={selected ? "" : value} onChange={onChange} placeholder="https://…" />
  </>;
}

export function BlockInspector({ block, site, onChange, onClone, onMove, onDelete }: {
  block: Block; site: Site; onChange(patch: Partial<Block>): void;
  onClone(): void; onMove(direction: -1 | 1): void; onDelete(): void;
}) {
  const grouped = ["features", "schedule", "faq", "gallery"].includes(block.type);
  const hasMedia = ["image", "hero", "video"].includes(block.type);
  const updateEntry = (id: string, patch: Partial<Entry>) =>
    onChange({ entries: block.entries.map(entry => entry.id === id ? { ...entry, ...patch } : entry) });
  return <>
    <div className="inspector-heading">
      <div><small>Abschnitt</small><h2>{blockLabels[block.type]}</h2></div>
      <div className="icon-group">
        {iconButton("Abschnitt nach oben", <ChevronUp />, () => onMove(-1))}
        {iconButton("Abschnitt nach unten", <ChevronDown />, () => onMove(1))}
        {iconButton("Abschnitt duplizieren", <Copy />, onClone)}
        {iconButton(block.hidden ? "Abschnitt einblenden" : "Abschnitt ausblenden", block.hidden ? <EyeOff /> : <Eye />, () => onChange({ hidden: !block.hidden }))}
      </div>
    </div>
    <TextField label="Dachzeile" value={block.eyebrow} onChange={eyebrow => onChange({ eyebrow })} />
    <TextField label="Überschrift" value={block.title} onChange={title => onChange({ title })} />
    <TextField label="Text" value={block.text} onChange={text => onChange({ text })} multiline />
    <div className="format-hint"><strong>**Fett**</strong><em>*Kursiv*</em><span>Doppelklick im Canvas zum Bearbeiten</span></div>
    <div className="row-fields">
      <Field label="Hintergrund">
        <select value={block.appearance} onChange={event => onChange({ appearance: event.target.value as Block["appearance"] })}>
          <option value="light">Standard</option><option value="surface">Fläche</option><option value="accent">Akzent</option>
        </select>
      </Field>
      <Field label="Ausrichtung">
        <select value={block.layout} onChange={event => onChange({ layout: event.target.value as Block["layout"] })}>
          <option value="split">Links</option><option value="center">Zentriert</option><option value="reverse">Bild links</option>
        </select>
      </Field>
    </div>
    {hasMedia && <details open><summary>Medium</summary><div className="details-body">
      <MediaChoice site={site} value={block.image} onChange={image => onChange({ image })} video={block.type === "video"} />
      <TextField label={block.type === "video" ? "Video-Beschreibung" : "Alternativtext"} value={block.alt} onChange={alt => onChange({ alt })} />
      {block.type !== "video" && (() => {
        const crop = block.crop ?? { fit: "cover", x: 50, y: 50 } as const;
        return <>
          <Field label="Bilddarstellung"><select value={crop.fit} onChange={event => onChange({ crop: { ...crop, fit: event.target.value as "cover" | "contain" } })}>
            <option value="cover">Rahmen füllen</option><option value="contain">Ganzes Bild zeigen</option>
          </select></Field>
          <div className="row-fields">
            <Field label="Ausschnitt horizontal"><input type="range" min="0" max="100" value={crop.x} onChange={event => onChange({ crop: { ...crop, x: Number(event.target.value) } })} /></Field>
            <Field label="Ausschnitt vertikal"><input type="range" min="0" max="100" value={crop.y} onChange={event => onChange({ crop: { ...crop, y: Number(event.target.value) } })} /></Field>
          </div>
        </>;
      })()}
    </div></details>}
    {block.type !== "quote" && <details open={["hero", "cta", "contact", "newsletter"].includes(block.type)}>
      <summary>{["contact", "newsletter"].includes(block.type) ? "Formular" : "Link"}</summary>
      <div className="details-body">
        <TextField label="Button-Text" value={block.linkLabel} onChange={linkLabel => onChange({ linkLabel })} />
        <TextField label={["contact", "newsletter"].includes(block.type) ? "Formular-Endpunkt oder mailto:" : "Linkziel"} value={block.link} onChange={link => onChange({ link })} placeholder="/kontakt/ oder https://…" />
        {!["contact", "newsletter"].includes(block.type) && <Field label="Mit Seite verknüpfen">
          <select value="" onChange={event => { if (event.target.value) onChange({ link: event.target.value }); }}>
            <option value="">Seite auswählen</option>
            {site.pages.map(page => <option key={page.id} value={page.slug ? `/${page.slug}/` : "/"}>{page.title}</option>)}
          </select>
        </Field>}
      </div>
    </details>}
    {block.type === "productFeature" && <TextField label="Produkt-Slug" value={block.product} onChange={product => onChange({ product })} />}
    {isShopBlock(block.type) && <p className="help">Produkte und Zahlungen verwaltest du in der verbundenen Shop-Verwaltung.</p>}
    {grouped && <details open><summary>Einträge ({block.entries.length})</summary><div className="details-body">
      {block.entries.map((entry, index) => <div className="entry-card" key={entry.id}>
        <div className="entry-top"><strong>Eintrag {index + 1}</strong>{iconButton("Eintrag entfernen", <Trash2 />, () => onChange({ entries: block.entries.filter(item => item.id !== entry.id) }))}</div>
        {block.type !== "gallery" && <TextField label={block.type === "faq" ? "Frage" : "Titel"} value={entry.title} onChange={title => updateEntry(entry.id, { title })} />}
        <TextField label={block.type === "faq" ? "Antwort" : "Beschreibung"} value={entry.text} onChange={text => updateEntry(entry.id, { text })} multiline />
        {["gallery", "features"].includes(block.type) && <>
          <MediaChoice site={site} value={entry.image || ""} onChange={image => updateEntry(entry.id, { image })} />
          <TextField label="Alternativtext" value={entry.alt || ""} onChange={alt => updateEntry(entry.id, { alt })} />
        </>}
        {["schedule", "features"].includes(block.type) && <TextField label="Linkziel" value={entry.link || ""} onChange={link => updateEntry(entry.id, { link })} />}
      </div>)}
      <button className="quiet stretch" onClick={() => onChange({ entries: [...block.entries, { id: crypto.randomUUID(), title: "Neuer Eintrag", text: "" }] })}><Plus size={15} /> Eintrag hinzufügen</button>
    </div></details>}
    <button className="danger stretch" onClick={onDelete}><Trash2 size={15} /> Abschnitt entfernen</button>
  </>;
}

const labels = {
  background: "Hintergrund", surface: "Fläche", text: "Text", muted: "Sekundärtext", accent: "Akzent", onAccent: "Text auf Akzent",
};

export function DesignPanel({ themes, theme, onAssign, onCreate, onSave }: {
  themes: DesignSystem[]; theme: DesignSystem; onAssign(id: string): void; onCreate(): void; onSave(theme: DesignSystem): void;
}) {
  const [draft, setDraft] = useState(theme);
  const [error, setError] = useState("");
  return <form onSubmit={event => {
    event.preventDefault();
    try {
      if (!draft.name.trim()) throw new Error("Gib dem Designsystem einen Namen.");
      designVariables(draft);
      onSave(draft);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ungültiges Designsystem");
    }
  }}>
    <div className="inspector-heading"><h2>Designsystem</h2>{iconButton("Designsystem anlegen", <Plus />, onCreate)}</div>
    <Field label="Zuweisung für diese Website">
      <select value={theme.id} onChange={event => onAssign(event.target.value)}>
        {themes.map(system => <option key={system.id} value={system.id}>{system.name}</option>)}
      </select>
    </Field>
    <TextField label="Name des Designsystems" value={draft.name} onChange={name => setDraft({ ...draft, name })} />
    <div className="color-list">
      {colorKeys.map(key => <label key={key}><input type="color" value={draft.colors[key]} onChange={event => setDraft({ ...draft, colors: { ...draft.colors, [key]: event.target.value } })} />{labels[key]}</label>)}
    </div>
    <TextField label="Schrift für Überschriften" value={draft.typography.heading} onChange={heading => setDraft({ ...draft, typography: { ...draft.typography, heading } })} />
    <TextField label="Schrift für Fließtext" value={draft.typography.body} onChange={body => setDraft({ ...draft, typography: { ...draft.typography, body } })} />
    <div className="row-fields">
      <Field label="Radius (px)"><input type="number" min={0} max={40} required value={draft.radius} onChange={event => setDraft({ ...draft, radius: Number(event.target.value) })} /></Field>
      <Field label="Abstand (px)"><input type="number" min={4} max={24} required value={draft.spacing} onChange={event => setDraft({ ...draft, spacing: Number(event.target.value) })} /></Field>
    </div>
    <p className="help">Änderungen werden für die Entwürfe aller Websites mit diesem Designsystem übernommen.</p>
    {error && <p role="alert" className="error">{error}</p>}
    <button className="primary stretch" type="submit">Design speichern</button>
  </form>;
}

export function MediaPanel({ site, onUpload, onUse, onRemove }: {
  site: Site; onUpload(files: FileList): void; onUse(media: Media): void; onRemove(media: Media): void;
}) {
  return <>
    <label className="upload-zone">
      <Upload size={19} /><strong>Datei hochladen</strong><span>Bilder und Videos</span>
      <input type="file" multiple accept="image/png,image/jpeg,image/webp,image/avif,image/gif,video/mp4,video/webm"
        onChange={event => { if (event.target.files?.length) onUpload(event.target.files); event.target.value = ""; }} />
    </label>
    <div className="media-grid">
      {mediaItems(site).map(media => <div className="media-card" key={media.id}>
        <button type="button" title={media.name} onClick={() => onUse(media)}>
          {media.mime.startsWith("image/") ? <img alt="" src={media.data} /> : <span className="media-placeholder"><Film size={20} /></span>}
          <span>{media.name}</span>
        </button>
        {!media.id.startsWith("/") && iconButton("Medium entfernen", <Trash2 />, () => onRemove(media))}
      </div>)}
    </div>
  </>;
}

export function SiteSettings({ site, onChange, onOrigin }: {
  site: Site; onChange(patch: Partial<Site>): void; onOrigin(value: string): void;
}) {
  return <>
    <div className="inspector-heading"><h2>Website-Einstellungen</h2></div>
    <TextField label="Website-Name" value={site.name} onChange={name => onChange({ name })} />
    <TextField label="Footer-Text" value={site.footer} onChange={footer => onChange({ footer })} multiline />
    <details open><summary><ImageIcon size={15} /> Logo</summary><div className="details-body">
      <MediaChoice site={site} value={site.logo} onChange={logo => onChange({ logo })} />
    </div></details>
    <details open><summary>Module</summary><div className="details-body">
      <label className="check"><input type="checkbox" checked={site.shop.enabled} onChange={event => onChange({ shop: { ...site.shop, enabled: event.target.checked } })} /> Shop-Modul aktivieren</label>
      {site.shop.enabled && <>
        <Field label="HTTPS-Adresse des Shops">
          <input type="url" key={site.id} defaultValue={site.shop.origin} placeholder="https://shop.example.de" onBlur={event => onOrigin(event.target.value)} />
        </Field>
        {site.shop.origin && <a className="quiet button-link" target="_blank" rel="noreferrer" href={site.shop.origin + "/admin"}>Shop-Verwaltung öffnen</a>}
        <p className="help">Der Shop liefert den öffentlichen Katalog. Checkout und Verwaltung laufen dort weiter.</p>
      </>}
    </div></details>
  </>;
}
