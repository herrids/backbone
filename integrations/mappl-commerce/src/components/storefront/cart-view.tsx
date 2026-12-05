"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ShoppingBag, Trash2 } from "lucide-react";
import { Price } from "@/components/shop/price";
import { QuantitySelector } from "@/components/shop/product-options";
import { Button } from "@/components/ui/button";
import { useCart } from "./cart-provider";
import type { ShopSettings } from "@/lib/commerce/types";
export function CartView({ settings }: { settings: ShopSettings }) {
  const { lines, hydrated, products, update } = useCart();
  if (!hydrated) return <p role="status">Warenkorb wird geladen …</p>;
  const items = lines
    .map((l) => ({
      ...l,
      p: products.find((p) => p.variants.some((v) => v.id === l.variantId)),
    }))
    .map((l) => ({ ...l, v: l.p?.variants.find((v) => v.id === l.variantId) }));
  const subtotal = items.reduce(
    (sum, l) => sum + ((l.v?.price ?? l.p?.price) || 0) * l.quantity,
    0,
  );
  if (!lines.length)
    return (
      <div className="club-empty">
        <ShoppingBag size={38} strokeWidth={1.1} />
        <h2>Platz für Lieblingsstücke.</h2>
        <p>Dein Warenkorb ist noch leer.</p>
        <Link href="/shop" className="primary-link">
          Shop entdecken <ArrowUpRight size={17} />
        </Link>
      </div>
    );
  return (
    <div className="club-cart-layout">
      <div className="club-cart-items">
        {items.map((l) => (
          <article key={l.variantId} className="club-cart-item">
            {l.p ? (
              <>
                <Link
                  href={`/shop/${l.p.slug}`}
                  className={`cart-item-image tone-${l.p.tone}`}
                >
                  <Image
                    src={l.p.imageUrls[0]}
                    alt={l.p.imageAlt}
                    width={130}
                    height={145}
                  />
                </Link>
                <div>
                  <p className="eyebrow">
                    {l.p.demo ? "Beispielprodukt" : l.p.category}
                  </p>
                  <Link href={`/shop/${l.p.slug}`}>
                    <h2>{l.p.name}</h2>
                  </Link>
                  <p>{l.v?.name}</p>
                  <p className="detail-tax">{l.p.taxLabel}</p>
                  <QuantitySelector
                    value={l.quantity}
                    onValueChange={(q) => update(l.variantId, q)}
                    max={
                      l.p.trackStock
                        ? Math.max(
                            l.quantity,
                            Math.min(20, l.v!.stock - l.v!.reserved),
                          )
                        : 20
                    }
                    id={`qty-${l.variantId}`}
                  />
                  {l.p.trackStock &&
                    l.quantity > l.v!.stock - l.v!.reserved && (
                      <p className="form-error">
                        Die Menge ist aktuell nicht verfügbar. Bitte reduzieren.
                      </p>
                    )}
                </div>
                <div className="cart-item-end">
                  <Price amount={(l.v?.price ?? l.p.price) * l.quantity} />
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`${l.p.name} entfernen`}
                    onClick={() => update(l.variantId, 0)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p>Dieser Artikel ist nicht mehr verfügbar.</p>
                <Button
                  variant="outline"
                  onClick={() => update(l.variantId, 0)}
                >
                  Entfernen
                </Button>
              </>
            )}
          </article>
        ))}
        <Link href="/shop" className="text-link">
          <ArrowLeft size={15} />
          Weiter stöbern
        </Link>
      </div>
      <aside className="club-order-summary">
        <p className="eyebrow">Deine Auswahl</p>
        <h2>Fast bei dir.</h2>
        <div className="summary-row">
          <span>Zwischensumme</span>
          <Price amount={subtotal} />
        </div>
        <div className="summary-row">
          <span>Versand</span>
          <span>
            {settings.shippingEnabled ? (
              <>
                <Price amount={settings.shippingPrice} /> bei Versand
              </>
            ) : settings.pickupEnabled ? (
              "Abholung"
            ) : (
              "Wird vor Verkaufsstart ergänzt"
            )}
          </span>
        </div>
        <p className="detail-tax">
          Der verbindliche Gesamtpreis wird nach Wahl der Lieferart angezeigt.
          Die Preis- und Steuerhinweise stehen jeweils am Artikel.
        </p>
        <Link href="/checkout" className="primary-link">
          Zur Kasse <ArrowUpRight size={17} />
        </Link>
        {!settings.shopEnabled && (
          <p className="club-notice">
            Der Shop wird vorbereitet. Bestellungen sind noch nicht
            freigeschaltet.
          </p>
        )}
        <Link href="/rechtliches/versand" className="text-link">
          Versand & Zahlung <ArrowUpRight size={14} />
        </Link>
      </aside>
    </div>
  );
}
