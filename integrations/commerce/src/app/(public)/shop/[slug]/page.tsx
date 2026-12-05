import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/storefront/product-detail";
import { getProduct, getSettings } from "@/lib/server/data";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const p = await getProduct((await params).slug);
  return {
    title: p?.name || "Produkt",
    description: p?.description,
    ...(p
      ? {
          alternates: { canonical: `/shop/${p.slug}` },
          openGraph: {
            title: p.name,
            description: p.description,
            images: p.imageUrls.map(url => ({ url, alt: p.imageAlt })),
          },
        }
      : {}),
    ...(p?.demo ? { robots: { index: false, follow: true } } : {}),
  };
}
export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  return <ProductDetail product={p} settings={await getSettings()} />;
}
