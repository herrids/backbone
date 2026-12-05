import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { db } from "@/lib/server/db";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = (process.env.APP_URL || "http://localhost:3000").replace(
    /\/$/,
    "",
  );
  const entries: MetadataRoute.Sitemap = [
    "/",
    "/shop",
    "/mitglied-werden",
    "/ueber-uns",
  ].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly",
    priority: path === "/" ? 1 : 0.8,
  }));
  if (!process.env.DATABASE_URL) return entries;
  const products = await db().product.findMany({
    where: { status: "ACTIVE", demo: false },
    select: { slug: true, updatedAt: true },
  });
  return [
    ...entries,
    ...products.map((p) => ({
      url: `${base}/shop/${p.slug}`,
      lastModified: p.updatedAt,
    })),
  ];
}
