import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      ...(process.env.SITE_INDEXABLE === "true"
        ? {
            allow: "/",
            disallow: [
              "/admin",
              "/api",
              "/checkout",
              "/warenkorb",
              "/bestellung/",
              "/mitgliedschaft/",
              "/design-system",
            ],
          }
        : { disallow: "/" }),
    },
    sitemap: `${process.env.APP_URL || "http://localhost:3000"}/sitemap.xml`,
  };
}
