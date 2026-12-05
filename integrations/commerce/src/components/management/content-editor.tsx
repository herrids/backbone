"use client";
import { useState } from "react";
import Image from "next/image";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { saveContent } from "@/lib/server/admin-actions";
import { ActionForm } from "./action-form";
import type {
  PageContent,
  LegalContent,
  ShopSettings,
} from "@/lib/commerce/types";
export function PageEditor({
  pageKey,
  content,
}: {
  pageKey: string;
  content: PageContent;
}) {
  const [p, set] = useState(content);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  async function upload(file: File | undefined, target: "hero" | "gallery") {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const data = new FormData();
      data.set("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: data,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      set((old) =>
        target === "hero"
          ? { ...old, image: json.url }
          : { ...old, gallery: [...old.gallery, { url: json.url, alt: "" }] },
      );
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload fehlgeschlagen.");
    } finally {
      setUploading(false);
    }
  }
  return (
    <ActionForm
      action={saveContent}
      fields={{ key: `page:${pageKey}` }}
      payload={p}
    >
      <section className="manage-panel">
        <h2>Einleitung</h2>
        {(
          [
            ["eyebrow", "Kleine Überschrift"],
            ["title", "Hauptüberschrift"],
            ["accent", "Akzentzeile"],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className="form-field">
            <Label htmlFor={`${pageKey}-${key}`}>{label}</Label>
            <Input
              id={`${pageKey}-${key}`}
              value={p[key]}
              onChange={(e) => set({ ...p, [key]: e.target.value })}
            />
          </div>
        ))}
        <div className="form-field">
          <Label htmlFor={`${pageKey}-intro`}>Kurzbeschreibung</Label>
          <textarea
            id={`${pageKey}-intro`}
            rows={3}
            value={p.intro}
            onChange={(e) => set({ ...p, intro: e.target.value })}
          />
        </div>
        <div className="form-field">
          <Label htmlFor={`${pageKey}-image-alt`}>
            Bildbeschreibung des Titelbildes
          </Label>
          <Input
            id={`${pageKey}-image-alt`}
            value={p.imageAlt || ""}
            onChange={(e) => set({ ...p, imageAlt: e.target.value })}
          />
        </div>
        {p.image && (
          <Image
            src={p.image}
            alt="Aktuelles Titelbild"
            width={260}
            height={180}
            className="editor-cover"
          />
        )}
        <div className="form-field">
          <Label htmlFor={`${pageKey}-image`}>Titelbild ersetzen</Label>
          <Input
            id={`${pageKey}-image`}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={(e) => {
              void upload(e.target.files?.[0], "hero");
              e.target.value = "";
            }}
          />
        </div>
      </section>
      <section className="manage-panel">
        <h2>Redaktioneller Inhalt</h2>
        <div className="form-field">
          <Label htmlFor={`${pageKey}-section`}>Abschnittsüberschrift</Label>
          <Input
            id={`${pageKey}-section`}
            value={p.sectionTitle}
            onChange={(e) => set({ ...p, sectionTitle: e.target.value })}
          />
        </div>
        <div className="form-field">
          <Label htmlFor={`${pageKey}-body`}>Text</Label>
          <textarea
            id={`${pageKey}-body`}
            rows={9}
            value={p.body}
            onChange={(e) => set({ ...p, body: e.target.value })}
          />
        </div>
        {p.values.map((v, i) => (
          <fieldset key={i} className="variant-editor">
            <legend>Wert / Thema {i + 1}</legend>
            <div className="form-field">
              <Label htmlFor={`value-title-${i}`}>Überschrift</Label>
              <Input
                id={`value-title-${i}`}
                value={v.title}
                onChange={(e) =>
                  set({
                    ...p,
                    values: p.values.map((x, n) =>
                      i === n ? { ...x, title: e.target.value } : x,
                    ),
                  })
                }
              />
            </div>
            <div className="form-field">
              <Label htmlFor={`value-text-${i}`}>Beschreibung</Label>
              <textarea
                id={`value-text-${i}`}
                rows={3}
                value={v.text}
                onChange={(e) =>
                  set({
                    ...p,
                    values: p.values.map((x, n) =>
                      i === n ? { ...x, text: e.target.value } : x,
                    ),
                  })
                }
              />
            </div>
            <Button
              type="button"
              variant="destructive"
              onClick={() =>
                set({ ...p, values: p.values.filter((_, n) => n !== i) })
              }
            >
              Thema entfernen
            </Button>
          </fieldset>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            set({ ...p, values: [...p.values, { title: "", text: "" }] })
          }
        >
          <Plus size={16} />
          Thema hinzufügen
        </Button>
      </section>
      {pageKey === "membership" && (
        <section className="manage-panel">
          <h2>Vorteile & häufige Fragen</h2>
          <div className="form-field">
            <Label htmlFor="page-benefits">
              Freigegebene Vorteile (ein Eintrag pro Zeile)
            </Label>
            <textarea
              id="page-benefits"
              rows={4}
              value={p.benefits.join("\n")}
              onChange={(e) =>
                set({ ...p, benefits: e.target.value.split("\n") })
              }
            />
          </div>
          {p.faq.map((f, i) => (
            <fieldset key={i} className="variant-editor">
              <legend>Frage {i + 1}</legend>
              <div className="form-field">
                <Label htmlFor={`faq-question-${i}`}>Frage</Label>
                <Input
                  id={`faq-question-${i}`}
                  value={f.question}
                  onChange={(e) =>
                    set({
                      ...p,
                      faq: p.faq.map((x, n) =>
                        i === n ? { ...x, question: e.target.value } : x,
                      ),
                    })
                  }
                />
              </div>
              <div className="form-field">
                <Label htmlFor={`faq-answer-${i}`}>Antwort</Label>
                <textarea
                  id={`faq-answer-${i}`}
                  rows={3}
                  value={f.answer}
                  onChange={(e) =>
                    set({
                      ...p,
                      faq: p.faq.map((x, n) =>
                        i === n ? { ...x, answer: e.target.value } : x,
                      ),
                    })
                  }
                />
              </div>
              <Button
                type="button"
                variant="destructive"
                onClick={() =>
                  set({ ...p, faq: p.faq.filter((_, n) => n !== i) })
                }
              >
                Frage entfernen
              </Button>
            </fieldset>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              set({ ...p, faq: [...p.faq, { question: "", answer: "" }] })
            }
          >
            <Plus size={16} />
            Frage hinzufügen
          </Button>
        </section>
      )}
      <section className="manage-panel">
        <h2>Bildergalerie</h2>
        <p>Die Galerie wird auf der Über-uns-Seite angezeigt.</p>
        {p.gallery.map((img, i) => (
          <div className="gallery-editor-row" key={img.url}>
            <Image
              src={img.url}
              alt={img.alt || "Neues Galeriebild"}
              width={120}
              height={90}
            />
            <div className="form-field">
              <Label htmlFor={`gallery-alt-${i}`}>Bildbeschreibung</Label>
              <Input
                id={`gallery-alt-${i}`}
                value={img.alt}
                required
                onChange={(e) =>
                  set({
                    ...p,
                    gallery: p.gallery.map((x, n) =>
                      n === i ? { ...x, alt: e.target.value } : x,
                    ),
                  })
                }
              />
            </div>
            <Button
              variant="destructive"
              type="button"
              size="icon"
              aria-label={`Galeriebild ${i + 1} entfernen`}
              onClick={() =>
                set({ ...p, gallery: p.gallery.filter((_, n) => n !== i) })
              }
            >
              <Trash2 size={16} />
            </Button>
          </div>
        ))}
        <div className="form-field">
          <Label htmlFor={`${pageKey}-gallery`}>Galeriebild hinzufügen</Label>
          <Input
            id={`${pageKey}-gallery`}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={(e) => {
              void upload(e.target.files?.[0], "gallery");
              e.target.value = "";
            }}
          />
        </div>
        {uploading && <p role="status">Upload läuft …</p>}
        {uploadError && (
          <p role="alert" className="form-error">
            {uploadError}
          </p>
        )}
      </section>
    </ActionForm>
  );
}
export function LegalEditor({
  slug,
  content,
}: {
  slug: string;
  content: LegalContent;
}) {
  const [p, set] = useState(content);
  return (
    <ActionForm
      action={saveContent}
      fields={{ key: `legal:${slug}` }}
      payload={p}
    >
      <section className="manage-panel">
        <h2>{p.title}</h2>
        <p>
          Nur fachlich und rechtlich geprüfte Texte freigeben. Neue Bestellungen
          speichern eine Kopie der bestätigten Version.
        </p>
        <div className="form-field">
          <Label htmlFor={`legal-${slug}`}>Vollständiger Text</Label>
          <textarea
            id={`legal-${slug}`}
            rows={14}
            required
            value={p.body}
            onChange={(e) =>
              set({ ...p, body: e.target.value, approved: false })
            }
          />
        </div>
        <div className="form-field">
          <Label htmlFor={`version-${slug}`}>Version / Stand</Label>
          <Input
            id={`version-${slug}`}
            placeholder="z. B. 2026-11-07"
            value={p.version}
            onChange={(e) => set({ ...p, version: e.target.value })}
          />
        </div>
        <label className="choice-label">
          <input
            type="checkbox"
            checked={p.approved}
            onChange={(e) => set({ ...p, approved: e.target.checked })}
          />
          Diese Fassung ist geprüft und zur Veröffentlichung freigegeben.
        </label>
      </section>
    </ActionForm>
  );
}
export function SettingsEditor({ settings }: { settings: ShopSettings }) {
  const [s, set] = useState(settings);
  function text(key: keyof ShopSettings, value: string) {
    set((old) => ({ ...old, [key]: value }));
  }
  function checkbox(key: keyof ShopSettings, label: string) {
    return (
      <label className="choice-label">
        <input
          type="checkbox"
          checked={!!s[key]}
          onChange={(e) => set((old) => ({ ...old, [key]: e.target.checked }))}
        />
        {label}
      </label>
    );
  }
  return (
    <ActionForm action={saveContent} fields={{ key: "settings" }} payload={s}>
      <section className="manage-panel">
        <h2>Betreiber & Kontakt</h2>
        {(
          [
            ["operatorName", "Verantwortlicher Betreiber"],
            ["operatorAddress", "Anschrift"],
            ["contactEmail", "Kontakt-E-Mail"],
          ] as const
        ).map(([key, label]) => (
          <div className="form-field" key={key}>
            <Label htmlFor={key}>{label}</Label>
            <Input
              id={key}
              type={key === "contactEmail" ? "email" : "text"}
              value={s[key]}
              onChange={(e) => text(key, e.target.value)}
            />
          </div>
        ))}
      </section>
      <section className="manage-panel">
        <h2>Versand & Abholung</h2>
        {checkbox("shippingEnabled", "Versand innerhalb Deutschlands anbieten")}
        <div className="form-two">
          <div className="form-field">
            <Label htmlFor="shipping-price">Versandkosten brutto in Euro</Label>
            <Input
              id="shipping-price"
              type="number"
              min="0"
              step="0.01"
              value={s.shippingPrice / 100}
              onChange={(e) =>
                set({
                  ...s,
                  shippingPrice: Math.round(Number(e.target.value) * 100),
                })
              }
            />
          </div>
          <div className="form-field">
            <Label htmlFor="shipping-tax">
              Enthaltener Versand-Steuersatz in %
            </Label>
            <Input
              id="shipping-tax"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={s.shippingTaxRateBps / 100}
              onChange={(e) =>
                set({
                  ...s,
                  shippingTaxRateBps: Math.round(Number(e.target.value) * 100),
                })
              }
            />
          </div>
        </div>
        {(
          [
            ["shippingLabel", "Freigegebener Versandpreis- und Steuerhinweis"],
            ["deliveryInfo", "Lieferzeit und Versandbedingungen"],
            ["pickupInfo", "Abholort, Zeiten und Ablauf"],
          ] as const
        ).map(([key, label]) => (
          <div className="form-field" key={key}>
            <Label htmlFor={key}>{label}</Label>
            <textarea
              id={key}
              rows={3}
              value={s[key]}
              onChange={(e) => text(key, e.target.value)}
            />
          </div>
        ))}
        {checkbox("pickupEnabled", "Kostenfreie Abholung anbieten")}
      </section>
      <section className="manage-panel">
        <h2>Altersprüfung</h2>
        <div className="form-field">
          <Label htmlFor="age-info">
            Tatsächlich eingerichtetes Prüfverfahren bei Verkauf und Übergabe
          </Label>
          <textarea
            id="age-info"
            rows={4}
            value={s.ageVerificationInfo}
            onChange={(e) => text("ageVerificationInfo", e.target.value)}
          />
        </div>
        {checkbox(
          "ageVerificationReady",
          "Das dokumentierte Altersprüfverfahren ist rechtlich geprüft und operativ eingerichtet.",
        )}
      </section>
      <section className="manage-panel">
        <h2>Verkaufsfreigabe</h2>
        {checkbox(
          "allowDemoCheckout",
          "Beispielprodukte ausschließlich im Stripe-Testmodus zum Testkauf zulassen",
        )}
        {checkbox(
          "legalApproved",
          "Preis-, Steuer-, Verbraucher- und Mitgliedschaftsangaben sind fachlich geprüft.",
        )}
        {checkbox("shopEnabled", "Checkout freischalten")}
        <p>
          Der Checkout prüft zusätzlich die Rechtstext-Versionen, Preise,
          Kontaktdaten und externen Dienste. Demoangebote werden im Live-Modus
          immer blockiert.
        </p>
      </section>
    </ActionForm>
  );
}
