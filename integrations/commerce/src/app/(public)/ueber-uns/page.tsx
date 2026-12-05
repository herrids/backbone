import type { Metadata } from "next";
import Image from "next/image";
import { getPage, getProducts } from "@/lib/server/data";
import { MembershipBanner } from "@/components/storefront/sections";
export const metadata: Metadata = {
  title: "Über den Shop",
  description: "Informationen zum Shop und zum Anbieter.",
};
export default async function About() {
  const [p, membership, products] = await Promise.all([
    getPage("about"),
    getPage("membership"),
    getProducts(),
  ]);
  return (
    <div className="club-container club-page">
      <header className="club-page-heading">
        {p.eyebrow && <p className="eyebrow">{p.eyebrow}</p>}
        <h1>
          {p.title}
          {p.accent && (
            <>
              <br />
              <em>{p.accent}</em>
            </>
          )}
        </h1>
        <p>{p.intro}</p>
      </header>
      {p.image && (
        <figure className="club-editorial-image">
          <Image
            src={p.image}
            alt={p.imageAlt ?? ""}
            fill
            sizes="90vw"
            preload
          />
          {p.imageAlt && <figcaption>{p.imageAlt}</figcaption>}
        </figure>
      )}
      {(p.sectionTitle || p.body) && (
        <section className="club-editorial-copy">
          {p.sectionTitle && <h2>{p.sectionTitle}</h2>}
          {p.body && <div className="whitespace-pre-line">{p.body}</div>}
        </section>
      )}
      <div className="club-about-values">
        {p.values.map((v, i) => (
          <article key={v.title}>
            <p className="eyebrow">0{i + 1}</p>
            <h3>{v.title}</h3>
            <p>{v.text}</p>
          </article>
        ))}
      </div>
      {p.gallery.length > 0 && (
        <section className="club-gallery" aria-label="Galerie">
          {p.gallery.map((img) => (
            <Image
              key={img.url}
              src={img.url}
              alt={img.alt}
              width={600}
              height={450}
              sizes="(max-width: 760px) 100vw, 45vw"
            />
          ))}
        </section>
      )}
      {products.some((product) => product.kind === "MEMBERSHIP") && (
        <MembershipBanner content={membership} />
      )}
    </div>
  );
}
