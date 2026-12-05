"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Package,
  ShoppingBag,
  Truck,
} from "lucide-react";
import {
  SizeSelector,
  QuantitySelector,
} from "@/components/shop/product-options";
import { Price } from "@/components/shop/price";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { useCart } from "./cart-provider";
import type { CatalogProduct, ShopSettings } from "@/lib/commerce/types";
export function ProductDetail({
  product: p,
  settings,
}: {
  product: CatalogProduct;
  settings: ShopSettings;
}) {
  const [variantId, setVariant] = useState(
    p.variants.find((v) => !p.trackStock || v.stock - v.reserved > 0)?.id ||
      p.variants[0]?.id ||
      "",
  );
  const [quantity, setQuantity] = useState(1);
  const [image, setImage] = useState(0);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const { add } = useCart();
  const variant = p.variants.find((v) => v.id === variantId);
  const max = p.trackStock
    ? Math.max(
        0,
        Math.min(20, (variant?.stock || 0) - (variant?.reserved || 0)),
      )
    : 20;
  return (
    <div className="club-container club-page">
      <Link href="/shop" className="text-link">
        <ArrowLeft size={15} />
        Zurück zum Shop
      </Link>
      <div className="club-product-detail">
        <div>
          <div className={`detail-image tone-${p.tone}`}>
            {p.imageUrls[image] ? (
              <Image
                src={p.imageUrls[image]}
                alt={p.imageAlt}
                fill
                sizes="(max-width: 760px) 100vw, 50vw"
                preload
              />
            ) : (
              <Package
                className="commerce-placeholder"
                aria-hidden="true"
                strokeWidth={1.2}
              />
            )}
            {p.demo && (
              <Badge className="detail-badge" variant="secondary">
                Beispielprodukt
              </Badge>
            )}
          </div>
          {p.imageUrls.length > 1 && (
            <div className="gallery-thumbs">
              {p.imageUrls.map((url, i) => (
                <button
                  type="button"
                  key={url}
                  onClick={() => setImage(i)}
                  aria-label={`Bild ${i + 1} anzeigen`}
                  aria-pressed={i === image}
                >
                  <Image
                    src={url}
                    alt={`${p.imageAlt} · Bild ${i + 1}`}
                    width={90}
                    height={90}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{p.category}</p>
          <h1>{p.name}</h1>
          <Price amount={variant?.price ?? p.price} />
          <p className="detail-tax">
            {p.taxLabel || "Preis- und Steuerinformationen werden ergänzt."}{" "}
            {p.kind === "PHYSICAL" && (
              <>
                {" "}
                <Link href="/rechtliches/versand">Versandinformationen</Link>
              </>
            )}
          </p>
          {p.volumeMl && (
            <p>
              Inhalt: {p.volumeMl} ml ·{" "}
              <Price
                amount={Math.round(
                  ((variant?.price ?? p.price) * 1000) / p.volumeMl,
                )}
              />{" "}
              / Liter{p.abv && ` · ${p.abv} % vol.`}
            </p>
          )}
          <p className="detail-description">{p.description}</p>
          {p.kind === "MEMBERSHIP" ? (
            <Link href="/mitglied-werden" className="primary-link">
              Zur Fördermitgliedschaft <ArrowUpRight size={17} />
            </Link>
          ) : (
            <>
              {p.variants.length > 1 && (
                <SizeSelector
                  sizes={p.variants.map((v) => v.name)}
                  value={variant?.name}
                  onValueChange={(name) => {
                    setVariant(p.variants.find((v) => v.name === name)!.id);
                    setQuantity(1);
                    setAdded(false);
                  }}
                  unavailable={
                    p.trackStock
                      ? p.variants
                          .filter((v) => v.stock - v.reserved <= 0)
                          .map((v) => v.name)
                      : []
                  }
                  name={`variant-${p.id}`}
                />
              )}
              <p className="detail-stock">
                {max > 0 ? (
                  <>
                    <span className="tiny-dot" />
                    {p.trackStock
                      ? `${(variant?.stock || 0) - (variant?.reserved || 0)} Stück verfügbar`
                      : "Verfügbar"}
                  </>
                ) : (
                  "Aktuell ausverkauft"
                )}
              </p>
              <div className="detail-add">
                <QuantitySelector
                  value={quantity}
                  onValueChange={(v) => {
                    setQuantity(v);
                    setAdded(false);
                  }}
                  max={max}
                />
                <Button
                  disabled={max < 1 || p.kind === "DIGITAL"}
                  onClick={() => {
                    try {
                      add(variantId, quantity);
                      setError("");
                      setAdded(true);
                    } catch (e) {
                      setError(
                        e instanceof Error
                          ? e.message
                          : "Bitte erneut versuchen.",
                      );
                    }
                  }}
                >
                  {added ? <Check size={17} /> : <ShoppingBag size={17} />}
                  {added ? "Im Warenkorb" : "In den Warenkorb"}
                </Button>
              </div>
              {added && (
                <Link href="/warenkorb" className="text-link">
                  Zum Warenkorb <ArrowUpRight size={16} />
                </Link>
              )}
              {error && (
                <p role="alert" className="form-error">
                  {error}
                </p>
              )}
              {p.demo && (
                <p className="club-notice">
                  Beispielangebot zur Vorschau. Ein Kauf ist erst nach Freigabe
                  möglich.
                </p>
              )}
            </>
          )}
          <Accordion>
            <AccordionItem>
              <AccordionTrigger>
                <Truck size={16} />
                Versand & Lieferung
              </AccordionTrigger>
              <AccordionContent>
                <p>
                  {p.shippingInfo ||
                    settings.deliveryInfo ||
                    "Informationen zu Versand, Lieferzeit und Abholung werden vor dem Verkaufsstart ergänzt."}
                </p>
              </AccordionContent>
            </AccordionItem>
            {p.legalProductInfo && (
              <AccordionItem>
                <AccordionTrigger>Produktinformationen</AccordionTrigger>
                <AccordionContent>
                  <p className="whitespace-pre-line">{p.legalProductInfo}</p>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
          {p.containsAlcohol && (
            <p className="club-notice">
              Ab {p.minimumAge} Jahren.{" "}
              {settings.ageVerificationInfo ||
                "Altersprüfung wird vor Verkaufsstart eingerichtet."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
