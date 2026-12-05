import Image from "next/image";
import Link from "next/link";
import { CatalogGrid } from "@/components/storefront/catalog-grid";
import {
  MembershipBanner,
  SectionTitle,
} from "@/components/storefront/sections";
import { getPage, getProducts } from "@/lib/server/data";

export default async function Home() {
  const [content, membership, products] = await Promise.all([
    getPage("home"),
    getPage("membership"),
    getProducts(),
  ]);
  const selected = products
    .filter((product) => product.kind !== "MEMBERSHIP" && product.featured)
    .slice(0, 3);

  return (
    <>
      <section
        className={
          content.image
            ? "club-hero club-container"
            : "club-hero club-hero-text-only club-container"
        }
      >
        <div className="club-hero-copy">
          {content.eyebrow && <p className="eyebrow">{content.eyebrow}</p>}
          <h1>
            {content.title}
            {content.accent && (
              <>
                <br />
                <em>{content.accent}</em>
              </>
            )}
          </h1>
          {content.intro && <p className="club-intro">{content.intro}</p>}
          <div className="club-actions">
            <Link href="/shop" className="primary-link">
              Shop entdecken
            </Link>
          </div>
        </div>
        {content.image && (
          <div className="club-hero-visual">
            <Image
              src={content.image}
              alt={content.imageAlt ?? ""}
              fill
              sizes="(max-width: 760px) 100vw, 48vw"
              preload
              className="club-hero-photo"
            />
          </div>
        )}
      </section>
      {(content.sectionTitle || content.body || content.values.length > 0) && (
        <section className="club-about club-container">
          <div>
            {content.sectionTitle && <h2>{content.sectionTitle}</h2>}
            <Link href="/ueber-uns" className="text-link">
              Über den Shop
            </Link>
          </div>
          <div>
            {content.body && <p className="club-about-lead">{content.body}</p>}
            {content.values.length > 0 && (
              <div className="club-values">
                {content.values.map((item) => (
                  <div key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
      <section className="club-container club-products-section">
        <SectionTitle title="Aus dem Sortiment">
          <Link href="/shop" className="text-link">
            Alle Produkte
          </Link>
        </SectionTitle>
        {selected.length ? (
          <CatalogGrid products={selected} />
        ) : (
          <p className="club-empty">
            Unsere ersten Produkte sind in Vorbereitung.
          </p>
        )}
      </section>
      {products.some((product) => product.kind === "MEMBERSHIP") && (
        <div className="club-container">
          <MembershipBanner content={membership} />
        </div>
      )}
    </>
  );
}
