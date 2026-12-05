import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { db } from "./db";
import {
  defaultPages,
  defaultSettings,
  defaultLegal,
  demoProducts,
  demoMembership,
} from "@/lib/commerce/defaults";
import type {
  CatalogProduct,
  PageContent,
  ShopSettings,
  LegalContent,
} from "@/lib/commerce/types";
export const getProducts = cache(async (): Promise<CatalogProduct[]> => {
  await connection();
  if (!process.env.DATABASE_URL) return [...demoProducts, demoMembership];
  return db().product.findMany({
    where: { status: "ACTIVE" },
    include: {
      variants: { where: { active: true }, orderBy: { name: "asc" } },
    },
    orderBy: { createdAt: "asc" },
  });
});
export const getProduct = cache(async (slug: string) =>
  (await getProducts()).find((p) => p.slug === slug),
);
async function content<T>(key: string, fallback: T): Promise<T> {
  await connection();
  if (!process.env.DATABASE_URL) return fallback;
  const row = await db().content.findUnique({ where: { key } });
  return row ? (row.value as T) : fallback;
}
export const getSettings = cache(() =>
  content<ShopSettings>("settings", defaultSettings),
);
export const getPage = cache((key: string) =>
  content<PageContent>(`page:${key}`, defaultPages[key] || defaultPages.home),
);
export const getLegal = cache((slug: string) =>
  content<LegalContent>(`legal:${slug}`, defaultLegal(slug)),
);
