"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Price } from "@/components/shop/price";
import { cn } from "@/lib/utils";

export type Product = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  image: string;
  imageAlt: string;
  tone?: "cream" | "sage" | "orange";
  badge?: string;
  available?: boolean;
};
export function ProductCard({
  product,
  onSelect,
  className,
  href,
}: {
  product: Product;
  onSelect?: (product: Product) => void;
  className?: string;
  href?: string;
}) {
  const available = product.available !== false;
  return (
    <Card className={cn("product-card", className)}>
      <div className={cn("product-image", `tone-${product.tone ?? "cream"}`)}>
        {href && (
          <Link
            href={href}
            className="product-image-link"
            aria-label={`${product.name} ansehen`}
          />
        )}
        {product.badge && (
          <Badge className="product-badge" variant="secondary">
            {product.badge}
          </Badge>
        )}
        {!available && (
          <Badge className="sold-out-badge" variant="outline">
            Ausverkauft
          </Badge>
        )}
        {product.image ? (
          <Image
            src={product.image}
            alt={product.imageAlt}
            width={500}
            height={500}
            className="product-art"
          />
        ) : (
          <Package
            className="commerce-placeholder"
            aria-hidden="true"
            strokeWidth={1.2}
          />
        )}
      </div>
      <CardContent className="product-info">
        <p className="eyebrow">{product.category}</p>
        <div className="product-name-row">
          <h3>
            {href ? <Link href={href}>{product.name}</Link> : product.name}
          </h3>
          <Price amount={product.price} />
        </div>
        <p>{product.description}</p>
        <button
          type="button"
          className="product-action"
          disabled={!available || !onSelect}
          onClick={() => onSelect?.(product)}
          aria-label={`${product.name} ansehen`}
        >
          <ArrowUpRight size={18} />
        </button>
      </CardContent>
    </Card>
  );
}
