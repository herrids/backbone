import { getProducts } from "@/lib/server/data";

/** Published storefront data only. The companion retains all mutations and checkout. */
export async function GET() {
  const products = (await getProducts())
    .filter(product => product.status === "ACTIVE")
    .map(product => {
      const prices = product.variants.filter(variant => variant.active)
        .map(variant => variant.price ?? product.price);
      const price = prices.length ? Math.min(...prices) : product.price;
      return {
        slug: product.slug,
        name: product.name,
        image: product.imageUrls[0] ?? "",
        alt: product.imageAlt,
        priceInCents: price,
        priceFrom: prices.some(value => value > price),
        kind: product.kind,
        interval: product.recurring ? product.interval : "once",
        intervalCount: product.recurring ? product.intervalCount : 1,
        available: product.variants.some(variant =>
          variant.active && (!product.trackStock || variant.stock > variant.reserved)),
        demo: product.demo,
      };
    });

  return Response.json({ version: 1, products }, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store",
    },
  });
}
