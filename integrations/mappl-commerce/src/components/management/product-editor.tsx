"use client";
import { useState, useActionState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Plus, Trash2, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { saveProduct } from "@/lib/server/admin-actions";
import type { CatalogProduct } from "@/lib/commerce/types";
import type { z } from "zod";
import type { productSchema } from "@/lib/commerce/validation";
type Draft = z.infer<typeof productSchema>;
const blank: Draft = {
  slug: "",
  name: "",
  category: "",
  description: "",
  kind: "PHYSICAL",
  status: "DRAFT",
  price: 100,
  imageUrls: [],
  imageAlt: "",
  tone: "cream",
  featured: false,
  demo: false,
  trackStock: true,
  lowStockThreshold: 5,
  taxRateBps: null,
  taxLabel: "",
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
  variants: [
    { name: "Einheitsgröße", sku: "", price: null, stock: 0, active: true },
  ],
};
export function ProductEditor({
  product,
  initialSuccess = false,
}: {
  product?: CatalogProduct;
  initialSuccess?: boolean;
}) {
  const router = useRouter();
  const [p, setP] = useState<Draft>(
    product
      ? {
          ...product,
          tone: product.tone as Draft["tone"],
          interval: product.interval as Draft["interval"],
          admissionPolicy: product.admissionPolicy as Draft["admissionPolicy"],
          requiredFields: product.requiredFields as Draft["requiredFields"],
        }
      : blank,
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const imageInput = useRef<HTMLInputElement>(null);
  const [state, action, pending] = useActionState(
    async (
      previous: import("@/lib/server/admin-actions").ActionState,
      form: FormData,
    ) => {
      const result = await saveProduct(previous, form);
      if (result.id && !product)
        router.replace(`/admin/produkte/${result.id}?gespeichert=1`);
      return result;
    },
    {},
  );
  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setP((old) => ({ ...old, [key]: value }));
  }
  async function upload(files: File[]) {
    if (!files.length || uploading) return;
    if (p.imageUrls.length + files.length > 12) {
      setUploadError(
        `Maximal 12 Bilder pro Produkt. Bitte höchstens ${12 - p.imageUrls.length} weitere Bilder auswählen.`,
      );
      return;
    }
    setUploading(true);
    setUploadError("");
    const errors: string[] = [];
    try {
      for (const file of files) {
        try {
          const data = new FormData();
          data.set("file", file);
          const res = await fetch("/api/admin/upload", {
            method: "POST",
            body: data,
          });
          const json = await res.json();
          if (!res.ok) throw new Error(json.error || "Upload fehlgeschlagen.");
          setP((old) => ({ ...old, imageUrls: [...old.imageUrls, json.url] }));
        } catch (e) {
          errors.push(
            `${file.name}: ${e instanceof Error ? e.message : "Upload fehlgeschlagen."}`,
          );
        }
      }
    } finally {
      setUploadError(errors.join(" "));
      setUploading(false);
    }
  }
  return (
    <form action={action} className="manage-form">
      <input type="hidden" name="payload" value={JSON.stringify(p)} />
      <section className="manage-panel">
        <h2>Das Angebot</h2>
        <div className="form-two">
          <div className="form-field">
            <Label htmlFor="product-name">Produktname</Label>
            <Input
              id="product-name"
              required
              value={p.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </div>
          <div className="form-field">
            <Label htmlFor="slug">URL-Kürzel</Label>
            <Input
              id="slug"
              required
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              placeholder="z-b-wiesen-shirt"
              value={p.slug}
              onChange={(e) => set("slug", e.target.value)}
            />
          </div>
          <div className="form-field">
            <Label htmlFor="kind">Angebotstyp</Label>
            <select
              id="kind"
              value={p.kind}
              onChange={(e) => {
                const kind = e.target.value as Draft["kind"];
                setP((old) => ({
                  ...old,
                  kind,
                  trackStock: kind === "PHYSICAL",
                  recurring: kind === "MEMBERSHIP" && old.recurring,
                }));
              }}
            >
              <option value="PHYSICAL">Physisches Produkt</option>
              <option value="MEMBERSHIP">Fördermitgliedschaft</option>
              <option value="DIGITAL">
                Nicht versandpflichtig (Verkauf noch gesperrt)
              </option>
            </select>
          </div>
          <div className="form-field">
            <Label htmlFor="category">Kurze Rubrik</Label>
            <Input
              id="category"
              value={p.category}
              onChange={(e) => set("category", e.target.value)}
            />
          </div>
        </div>
        <div className="form-field">
          <Label htmlFor="description">Beschreibung</Label>
          <textarea
            id="description"
            rows={5}
            required
            value={p.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </div>
        <div className="form-two">
          <div className="form-field">
            <Label htmlFor="price">Bruttopreis / Beitrag in Euro</Label>
            <Input
              id="price"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={p.price / 100}
              onChange={(e) =>
                set("price", Math.round(Number(e.target.value) * 100))
              }
            />
          </div>
          <div className="form-field">
            <Label htmlFor="tax">Enthaltener Steuersatz in %</Label>
            <Input
              id="tax"
              type="number"
              min="0"
              max="100"
              step="0.01"
              placeholder="Fachlich festlegen"
              value={p.taxRateBps === null ? "" : p.taxRateBps / 100}
              onChange={(e) =>
                set(
                  "taxRateBps",
                  e.target.value === ""
                    ? null
                    : Math.round(Number(e.target.value) * 100),
                )
              }
            />
          </div>
        </div>
        <div className="form-field">
          <Label htmlFor="tax-label">
            Freigegebener Preis- und Steuerhinweis
          </Label>
          <Input
            id="tax-label"
            placeholder="Den tatsächlich zutreffenden Hinweis eintragen"
            value={p.taxLabel}
            onChange={(e) => set("taxLabel", e.target.value)}
          />
        </div>
        <div className="form-field">
          <Label htmlFor="shipping-info">
            Versand- und Lieferinformationen
          </Label>
          <textarea
            id="shipping-info"
            rows={3}
            value={p.shippingInfo}
            onChange={(e) => set("shippingInfo", e.target.value)}
          />
        </div>
      </section>
      <section className="manage-panel">
        <h2>Bilder</h2>
        <p>
          JPG, PNG oder WebP · bis 4 MB pro Bild · maximal 12 Bilder.
          Mehrfachauswahl möglich. Die erste Datei ist das Titelbild.
        </p>
        <div className="editor-images">
          {p.imageUrls.map((url, i) => (
            <div key={`${url}-${i}`}>
              <Image
                src={url}
                alt={`Produktbild ${i + 1}`}
                width={140}
                height={140}
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                aria-label={`Bild ${i + 1} entfernen`}
                onClick={() =>
                  set(
                    "imageUrls",
                    p.imageUrls.filter((_, n) => n !== i),
                  )
                }
              >
                <Trash2 size={16} />
              </Button>
            </div>
          ))}
        </div>
        <div className="form-field">
          <input
            ref={imageInput}
            id="image-upload"
            aria-label="Produktbilder auswählen"
            type="file"
            hidden
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading || p.imageUrls.length >= 12}
            onChange={(e) => {
              void upload(Array.from(e.target.files ?? []));
              e.target.value = "";
            }}
          />
          <Button
            type="button"
            className="min-h-11 cursor-pointer self-start px-4"
            disabled={uploading || p.imageUrls.length >= 12}
            onClick={() => imageInput.current?.click()}
          >
            <Upload size={16} />
            {uploading ? "Bilder werden hochgeladen …" : "Bilder hochladen"}
          </Button>
        </div>
        {uploading && <p role="status">Bilder werden hochgeladen …</p>}
        {uploadError && (
          <p className="form-error" role="alert">
            {uploadError}
          </p>
        )}
        <div className="form-field">
          <Label htmlFor="image-alt">Bildbeschreibung für Screenreader</Label>
          <Input
            id="image-alt"
            value={p.imageAlt}
            required
            onChange={(e) => set("imageAlt", e.target.value)}
          />
        </div>
        <details>
          <summary>Vorhandenes Bild aus dem Bildspeicher verwenden</summary>
          <div className="form-field">
            <Label htmlFor="image-url">Lokaler Pfad oder Blob-URL</Label>
            <Input
              id="image-url"
              placeholder="/images/wiesen-shirt.svg"
              disabled={uploading || p.imageUrls.length >= 12}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  const input = e.currentTarget;
                  if (input.value) {
                    set("imageUrls", [...p.imageUrls, input.value]);
                    input.value = "";
                  }
                }
              }}
            />
            <p>Adresse eingeben und mit Enter hinzufügen.</p>
          </div>
        </details>
        <div className="form-field">
          <Label htmlFor="tone">Bildhintergrund</Label>
          <select
            id="tone"
            value={p.tone}
            onChange={(e) => set("tone", e.target.value as Draft["tone"])}
          >
            <option value="cream">Papiercreme</option>
            <option value="sage">Wiesennebel</option>
            <option value="orange">Feigenrosa</option>
          </select>
        </div>
      </section>
      <section className="manage-panel">
        <h2>Varianten & Bestand</h2>
        {p.kind === "PHYSICAL" && (
          <label className="choice-label">
            <input
              type="checkbox"
              checked={p.trackStock}
              onChange={(e) => set("trackStock", e.target.checked)}
            />
            Bestand verwalten und Überverkäufe verhindern
          </label>
        )}
        <div className="form-field">
          <Label htmlFor="low-stock">Hinweis bei verfügbarem Bestand bis</Label>
          <Input
            id="low-stock"
            type="number"
            min="0"
            value={p.lowStockThreshold}
            onChange={(e) => set("lowStockThreshold", Number(e.target.value))}
          />
        </div>
        {p.variants.map((v, i) => (
          <fieldset className="variant-editor" key={v.id || `new-${i}`}>
            <legend>Variante {i + 1}</legend>
            <div className="form-two">
              <div className="form-field">
                <Label htmlFor={`variant-name-${i}`}>Bezeichnung / Größe</Label>
                <Input
                  id={`variant-name-${i}`}
                  value={v.name}
                  required
                  onChange={(e) =>
                    set(
                      "variants",
                      p.variants.map((x, j) =>
                        j === i ? { ...x, name: e.target.value } : x,
                      ),
                    )
                  }
                />
              </div>
              <div className="form-field">
                <Label htmlFor={`sku-${i}`}>Artikelnummer (SKU)</Label>
                <Input
                  id={`sku-${i}`}
                  value={v.sku}
                  required
                  onChange={(e) =>
                    set(
                      "variants",
                      p.variants.map((x, j) =>
                        j === i ? { ...x, sku: e.target.value } : x,
                      ),
                    )
                  }
                />
              </div>
              <div className="form-field">
                <Label htmlFor={`stock-${i}`}>
                  Physischer Bestand inkl. Reservierungen
                </Label>
                <Input
                  id={`stock-${i}`}
                  type="number"
                  min="0"
                  value={v.stock}
                  onChange={(e) =>
                    set(
                      "variants",
                      p.variants.map((x, j) =>
                        j === i ? { ...x, stock: Number(e.target.value) } : x,
                      ),
                    )
                  }
                />
              </div>
              <div className="form-field">
                <Label htmlFor={`variant-price-${i}`}>
                  Abweichender Preis in Euro (optional)
                </Label>
                <Input
                  id={`variant-price-${i}`}
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={v.price === null ? "" : v.price / 100}
                  onChange={(e) =>
                    set(
                      "variants",
                      p.variants.map((x, j) =>
                        j === i
                          ? {
                              ...x,
                              price: e.target.value
                                ? Math.round(Number(e.target.value) * 100)
                                : null,
                            }
                          : x,
                      ),
                    )
                  }
                />
              </div>
            </div>
            <label className="choice-label">
              <input
                type="checkbox"
                checked={v.active}
                onChange={(e) =>
                  set(
                    "variants",
                    p.variants.map((x, j) =>
                      j === i ? { ...x, active: e.target.checked } : x,
                    ),
                  )
                }
              />
              Variante verfügbar
            </label>
            <Button
              type="button"
              variant="destructive"
              disabled={p.variants.length <= 1}
              onClick={() =>
                set(
                  "variants",
                  p.variants.filter((_, j) => i !== j),
                )
              }
            >
              <Trash2 size={15} />
              Variante entfernen
            </Button>
          </fieldset>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            set("variants", [
              ...p.variants,
              { name: "", sku: "", stock: 0, price: null, active: true },
            ])
          }
        >
          <Plus size={16} />
          Variante hinzufügen
        </Button>
      </section>
      {p.kind === "MEMBERSHIP" && (
        <section className="manage-panel">
          <h2>Beitrag & Mitgliedschaft</h2>
          <label className="choice-label">
            <input
              type="checkbox"
              checked={p.recurring}
              onChange={(e) => set("recurring", e.target.checked)}
            />
            Beitrag wiederkehrend über Stripe einziehen
          </label>
          <div className="form-two">
            <div className="form-field">
              <Label htmlFor="interval">Beitragsintervall</Label>
              <select
                id="interval"
                value={p.interval}
                onChange={(e) =>
                  set("interval", e.target.value as Draft["interval"])
                }
              >
                <option value="year">Jahr(e)</option>
                <option value="month">Monat(e)</option>
              </select>
            </div>
            <div className="form-field">
              <Label htmlFor="interval-count">Anzahl je Intervall</Label>
              <Input
                id="interval-count"
                type="number"
                min="1"
                max="12"
                value={p.intervalCount}
                onChange={(e) => set("intervalCount", Number(e.target.value))}
              />
            </div>
            <div className="form-field">
              <Label htmlFor="term">Vereinbarte Laufzeit in Monaten</Label>
              <Input
                id="term"
                type="number"
                min="1"
                value={p.termMonths ?? ""}
                onChange={(e) =>
                  set(
                    "termMonths",
                    e.target.value ? Number(e.target.value) : null,
                  )
                }
              />
            </div>
            <div className="form-field">
              <Label htmlFor="admission">Aufnahmeverfahren</Label>
              <select
                id="admission"
                value={p.admissionPolicy}
                onChange={(e) =>
                  set(
                    "admissionPolicy",
                    e.target.value as Draft["admissionPolicy"],
                  )
                }
              >
                <option value="manual">
                  Separater Aufnahmeentscheid des Vereins
                </option>
                <option value="automatic">
                  Automatisch nach Zahlung (nur wenn Bedingungen dies vorsehen)
                </option>
              </select>
            </div>
          </div>
          {(
            [
              ["membershipTerms", "Mitgliedschaftsbedingungen"],
              ["renewalInfo", "Verlängerungsbedingungen"],
              ["cancellationInfo", "Beendigungsbedingungen"],
            ] as const
          ).map(([key, label]) => (
            <div className="form-field" key={key}>
              <Label htmlFor={key}>{label}</Label>
              <textarea
                id={key}
                rows={4}
                value={p[key]}
                onChange={(e) => set(key, e.target.value)}
              />
            </div>
          ))}
          <div className="form-field">
            <Label htmlFor="benefits">
              Freigegebene Vorteile (ein Eintrag pro Zeile)
            </Label>
            <textarea
              id="benefits"
              rows={4}
              value={p.benefits.join("\n")}
              onChange={(e) => set("benefits", e.target.value.split("\n"))}
            />
          </div>
          <p>Zusätzlich benötigte Mitgliederdaten:</p>
          {(["phone", "birthDate"] as const).map((key) => (
            <label key={key} className="choice-label">
              <input
                type="checkbox"
                checked={p.requiredFields.includes(key)}
                onChange={(e) =>
                  set(
                    "requiredFields",
                    e.target.checked
                      ? [...p.requiredFields, key]
                      : p.requiredFields.filter((x) => x !== key),
                  )
                }
              />
              {key === "phone" ? "Telefonnummer" : "Geburtsdatum"}
            </label>
          ))}
        </section>
      )}
      {p.kind === "PHYSICAL" && (
        <section className="manage-panel">
          <h2>Alkoholhaltige Produkte</h2>
          <label className="choice-label">
            <input
              type="checkbox"
              checked={p.containsAlcohol}
              onChange={(e) => set("containsAlcohol", e.target.checked)}
            />
            Dieses Produkt enthält Alkohol
          </label>
          {p.containsAlcohol && (
            <>
              <div className="form-field">
                <Label htmlFor="minimum-age">
                  Rechtlich und fachlich geprüftes Mindestalter
                </Label>
                <Input
                  id="minimum-age"
                  type="number"
                  min="1"
                  max="99"
                  required
                  value={p.minimumAge ?? ""}
                  onChange={(e) =>
                    set(
                      "minimumAge",
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                />
              </div>
              <div className="form-two">
                <div className="form-field">
                  <Label htmlFor="volume">Füllmenge in Millilitern</Label>
                  <Input
                    id="volume"
                    type="number"
                    min="1"
                    value={p.volumeMl ?? ""}
                    onChange={(e) =>
                      set(
                        "volumeMl",
                        e.target.value ? Number(e.target.value) : null,
                      )
                    }
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="abv">Alkoholgehalt (% vol.)</Label>
                  <Input
                    id="abv"
                    value={p.abv}
                    onChange={(e) => set("abv", e.target.value)}
                  />
                </div>
              </div>
              <div className="form-field">
                <Label htmlFor="legal-product">
                  Rechtlich geprüfte Produktpflichtangaben
                </Label>
                <textarea
                  id="legal-product"
                  rows={5}
                  value={p.legalProductInfo}
                  onChange={(e) => set("legalProductInfo", e.target.value)}
                />
              </div>
              <p className="club-notice">
                Die Freischaltung setzt ein tatsächlich eingerichtetes
                Altersprüfverfahren bei Verkauf und Übergabe voraus. Eine
                Checkbox allein genügt nicht.
              </p>
            </>
          )}
        </section>
      )}
      <section className="manage-panel">
        <h2>Veröffentlichung</h2>
        <div className="form-field">
          <Label htmlFor="status">Sichtbarkeit</Label>
          <select
            id="status"
            value={p.status}
            onChange={(e) => set("status", e.target.value as Draft["status"])}
          >
            <option value="DRAFT">Entwurf · ausgeblendet</option>
            <option value="ACTIVE">Veröffentlicht</option>
            <option value="ARCHIVED">Archiviert</option>
          </select>
        </div>
        <label className="choice-label">
          <input
            type="checkbox"
            checked={p.featured}
            onChange={(e) => set("featured", e.target.checked)}
          />
          Auf der Startseite hervorheben
        </label>
        <label className="choice-label">
          <input
            type="checkbox"
            checked={p.demo}
            onChange={(e) => set("demo", e.target.checked)}
          />
          Beispielprodukt (für echten Verkauf gesperrt)
        </label>
      </section>
      <div className="form-actions sticky-save">
        <Button type="submit" disabled={pending || uploading}>
          {pending ? "Wird gespeichert …" : "Produkt speichern"}
        </Button>
        {state.error && (
          <p role="alert" className="form-error">
            {state.error}
          </p>
        )}
        {(state.success || initialSuccess) && !state.error && (
          <p role="status" className="form-success">
            {state.success || "Produkt gespeichert."}
          </p>
        )}
      </div>
    </form>
  );
}
