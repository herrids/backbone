"use client";
import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";
import { ProductCard } from "@/components/shop/product-card";
import { Price } from "@/components/shop/price";
import type { CatalogProduct } from "@/lib/commerce/types";
export function CatalogGrid({ products }: { products: CatalogProduct[] }) {
  return (
    <div className="club-product-grid">
      {products.map((p) => (
        <div key={p.id} className="club-product-wrap">
          <ProductCard
            product={{
              id: p.id,
              name: p.name,
              category: p.category || "Sortiment",
              description: p.demo
                ? "Beispielprodukt · noch kein Verkaufsangebot"
                : p.taxLabel,
              price: Math.min(
                p.price,
                ...p.variants.map((v) => v.price ?? p.price),
              ),
              image: p.imageUrls[0] || "",
              imageAlt: p.imageAlt,
              tone: p.tone as "cream" | "sage" | "orange",
              badge: p.demo
                ? "Beispielprodukt"
                : p.trackStock &&
                    p.variants.every((v) => v.stock - v.reserved <= 0)
                  ? "Ausverkauft"
                  : undefined,
            }}
            href={`/shop/${p.slug}`}
          />
          <Link className="product-detail-link" href={`/shop/${p.slug}`}>
            <span className="sr-only">{p.name} – </span>Details entdecken{" "}
            <ArrowUpRight size={14} />
          </Link>
        </div>
      ))}
    </div>
  );
}
export function MembershipTile({ product }: { product?: CatalogProduct }) {
  return (
    <Link href="/mitglied-werden" className="club-membership-tile">
      <div>
        <Heart size={32} strokeWidth={1.3} />
        <h3>{product?.name || "Fördermitgliedschaft"}</h3>
        {product?.description && <p>{product.description}</p>}
      </div>
      <div className="membership-tile-bottom">
        {product && product.price > 0 ? (
          <Price
            amount={product.price}
            suffix={
              product.recurring
                ? `${product.intervalCount} ${product.interval === "year" ? "Jahr(e)" : "Monat(e)"}`
                : undefined
            }
          />
        ) : (
          <span>Beitrag wird noch bekanntgegeben</span>
        )}
        <span className="round-arrow">
          <ArrowUpRight size={22} />
        </span>
      </div>
    </Link>
  );
}
