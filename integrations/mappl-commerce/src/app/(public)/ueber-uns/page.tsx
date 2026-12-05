import type { Metadata } from "next";
import Image from "next/image";
import { getPage } from "@/lib/server/data";
import { MembershipBanner } from "@/components/storefront/sections";
export const metadata: Metadata = {
  title: "Der Verein",
  description:
    "Mappl Streuobst e.V. aus Bad Camberg: die Freunde hinter Mapplwein, unsere Streuobstwiesen und das gemeinsame Keltern im Taunus.",
};
export default async function About() {
  const [p, membership] = await Promise.all([
    getPage("about"),
    getPage("membership"),
  ]);
  return (
    <div className="club-container club-page">
      <header className="club-page-heading">
        <p className="eyebrow">
          <span className="brand-dot" />
          {p.eyebrow}
        </p>
        <h1>
          {p.title}
          <br />
          <em>{p.accent}</em>
        </h1>
        <p>{p.intro}</p>
      </header>
      <figure className="club-editorial-image">
        <Image
          src={p.image}
          alt={p.imageAlt || "Apfelbaum auf einer Streuobstwiese · Symbolbild"}
          fill
          sizes="90vw"
          preload
        />
        <figcaption>
          {p.imageAlt || "Unsere Begeisterung beginnt beim Apfel. · Symbolbild"}
        </figcaption>
      </figure>
      <section className="club-editorial-copy">
        <h2>{p.sectionTitle}</h2>
        <div className="whitespace-pre-line">{p.body}</div>
      </section>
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
        <section
          className="club-gallery"
          aria-label="Einblicke in die Arbeit von Mappl Streuobst e.V."
        >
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
      <MembershipBanner content={membership} />
    </div>
  );
}
